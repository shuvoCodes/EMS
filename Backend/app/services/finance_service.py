"""Finance service for fee settlement, SMS triggers, and double-sided Day Book accounting."""

from datetime import UTC, date, datetime
from decimal import Decimal
import uuid

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.utils import number_to_words_bdt
from app.models.documents import SMSLog
from app.models.finance import (
    DayBookEntry,
    FeeHead,
    LedgerAccount,
    PaymentTransaction,
    StudentFeeBill,
)
from app.models.student import Student

settings = get_settings()


def calculate_bill_net_payable(
    *,
    fee_amount: Decimal,
    waiver_amount: Decimal,
    fine_amount: Decimal,
    payment_adjust: Decimal,
    uspc: Decimal = Decimal("0.00"),
    admission_fee: Decimal | None = None,
    food_allowance: Decimal | None = None,
    egg_khash_expense: Decimal | None = None,
    miscellaneous_expense: Decimal | None = None,
) -> Decimal:
    """Calculate the amount a student must pay for one bill."""
    charges = sum(
        (
            Decimal(fee_amount),
            Decimal(admission_fee or 0),
            Decimal(food_allowance or 0),
            Decimal(egg_khash_expense or 0),
            Decimal(miscellaneous_expense or 0),
            Decimal(uspc),
        ),
        Decimal("0.00"),
    )
    net_payable = (
        charges
        - Decimal(waiver_amount)
        + Decimal(fine_amount)
        - Decimal(payment_adjust)
    )
    return max(Decimal("0.00"), net_payable)


def _new_ref(prefix: str) -> str:
    return f"{prefix}-{uuid.uuid4().hex[:10].upper()}"


def apply_bill_payment(
    db: Session,
    bill: StudentFeeBill,
    paid_amount: Decimal,
) -> None:
    """Update StudentFeeBill paid/due amounts and status."""
    new_paid = Decimal(bill.paid_amount) + paid_amount
    net_payable = calculate_bill_net_payable(
        fee_amount=bill.fee_amount,
        waiver_amount=bill.waiver_amount,
        fine_amount=bill.fine_amount,
        payment_adjust=bill.payment_adjust,
        uspc=bill.uspc,
        admission_fee=bill.admission_fee,
        food_allowance=bill.food_allowance,
        egg_khash_expense=bill.egg_khash_expense,
        miscellaneous_expense=bill.miscellaneous_expense,
    )
    new_due = max(Decimal("0.00"), net_payable - new_paid)
    bill.paid_amount = new_paid
    bill.due_amount = new_due
    if new_due == Decimal("0.00"):
        bill.status = "paid"
    elif new_paid > Decimal("0.00"):
        bill.status = "partial"
    else:
        bill.status = "unpaid"


def post_day_book_entry(
    db: Session,
    institution_id: int,
    entry_date: date,
    account: LedgerAccount,
    entry_type: str,
    head_name: str,
    amount: Decimal,
    recorded_by: str,
    description: str | None = None,
    reference_type: str | None = None,
    reference_id: int | None = None,
    target_account: LedgerAccount | None = None,
) -> list[DayBookEntry]:
    """Post a Day Book voucher and atomically update account balances."""
    entries: list[DayBookEntry] = []

    if entry_type == "Cash Receipt":
        account.current_balance = Decimal(account.current_balance) + amount
        entry = DayBookEntry(
            institution_id=institution_id,
            entry_date=entry_date,
            ledger_account_id=account.id,
            entry_type=entry_type,
            head_name=head_name,
            voucher_no=_new_ref("CR"),
            debit_amount=amount,
            credit_amount=Decimal("0.00"),
            description=description,
            reference_type=reference_type,
            reference_id=reference_id,
            recorded_by=recorded_by,
        )
        db.add(entry)
        entries.append(entry)

    elif entry_type == "Expense":
        account.current_balance = Decimal(account.current_balance) - amount
        entry = DayBookEntry(
            institution_id=institution_id,
            entry_date=entry_date,
            ledger_account_id=account.id,
            entry_type=entry_type,
            head_name=head_name,
            voucher_no=_new_ref("EX"),
            debit_amount=Decimal("0.00"),
            credit_amount=amount,
            description=description,
            reference_type=reference_type,
            reference_id=reference_id,
            recorded_by=recorded_by,
        )
        db.add(entry)
        entries.append(entry)

    elif entry_type in ("Bank Deposit", "Cash Withdraw"):
        if target_account is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="target_account_id is required for Bank Deposit / Cash Withdraw",
            )
        # Source account credited (outflow), Target account debited (inflow)
        account.current_balance = Decimal(account.current_balance) - amount
        target_account.current_balance = Decimal(target_account.current_balance) + amount
        voucher_base = _new_ref("TR")
        out_entry = DayBookEntry(
            institution_id=institution_id,
            entry_date=entry_date,
            ledger_account_id=account.id,
            entry_type=entry_type,
            head_name=f"{head_name} (Out -> {target_account.name})",
            voucher_no=f"{voucher_base}-OUT",
            debit_amount=Decimal("0.00"),
            credit_amount=amount,
            description=description,
            reference_type=reference_type,
            reference_id=reference_id,
            recorded_by=recorded_by,
        )
        in_entry = DayBookEntry(
            institution_id=institution_id,
            entry_date=entry_date,
            ledger_account_id=target_account.id,
            entry_type=entry_type,
            head_name=f"{head_name} (In <- {account.name})",
            voucher_no=f"{voucher_base}-IN",
            debit_amount=amount,
            credit_amount=Decimal("0.00"),
            description=description,
            reference_type=reference_type,
            reference_id=reference_id,
            recorded_by=recorded_by,
        )
        db.add(out_entry)
        db.add(in_entry)
        entries.extend([out_entry, in_entry])

    return entries


def record_counter_payment(
    db: Session,
    institution_id: int,
    student: Student,
    account: LedgerAccount,
    paid_amount: Decimal,
    received_by: str,
    paid_by: str,
    payment_channel: str,
    payment_date: date,
    payment_note: str | None,
    send_sms: bool,
    bill: StudentFeeBill | None = None,
) -> PaymentTransaction:
    """Settle a counter fee collection, post Day Book receipt, and optionally log SMS."""
    fee_head_name = "Fee Collection"
    if bill is not None:
        apply_bill_payment(db, bill, paid_amount)
        fee_head = db.query(FeeHead).filter(FeeHead.id == bill.fee_head_id).first()
        if fee_head:
            fee_head_name = fee_head.name

    trx = PaymentTransaction(
        institution_id=institution_id,
        student_id=student.id,
        fee_bill_id=bill.id if bill else None,
        ledger_account_id=account.id,
        slip_no=_new_ref("SLP"),
        payment_channel=payment_channel,
        is_online=False,
        paid_amount=paid_amount,
        in_words=number_to_words_bdt(paid_amount),
        payment_date=payment_date,
        status="Paid",
        received_by=received_by,
        paid_by=paid_by,
        payment_note=payment_note,
        send_sms=send_sms,
        verified_at=datetime.now(UTC),
    )
    db.add(trx)
    db.flush()

    post_day_book_entry(
        db=db,
        institution_id=institution_id,
        entry_date=payment_date,
        account=account,
        entry_type="Cash Receipt",
        head_name=fee_head_name,
        amount=paid_amount,
        recorded_by=received_by,
        description=f"Slip {trx.slip_no} - {student.name} ({student.student_code})",
        reference_type="payment_transaction",
        reference_id=trx.id,
    )

    if send_sms and student.mobile:
        sms = SMSLog(
            institution_id=institution_id,
            recipient_mobile=student.mobile,
            message_text=(
                f"Dear Guardian, Fee BDT {paid_amount} received for {student.name} "
                f"(Slip: {trx.slip_no}). Thank you."
            ),
            category="fee_payment",
            status="sent",
            provider=settings.SMS_PROVIDER_MODE,
        )
        db.add(sms)

    db.commit()
    db.refresh(trx)
    return trx


def settle_online_webhook(
    db: Session,
    trx: PaymentTransaction,
    gateway_trx_id: str,
    webhook_status: str,
    paid_amount: Decimal,
    account: LedgerAccount | None,
    send_sms: bool,
) -> PaymentTransaction:
    """Idempotently verify and settle an online payment callback (bKash/Nagad/CellFin/SSLCommerz)."""
    # Idempotency guard: if already Paid, return without duplicate ledger postings
    if trx.status == "Paid":
        return trx

    trx.gateway_trx_id = gateway_trx_id
    if webhook_status != "Paid":
        trx.status = webhook_status
        db.commit()
        db.refresh(trx)
        return trx

    if Decimal(trx.paid_amount) != paid_amount:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Webhook paid_amount does not match initiated invoice amount",
        )

    trx.status = "Paid"
    trx.payment_date = date.today()
    trx.verified_at = datetime.now(UTC)
    trx.send_sms = send_sms
    if not trx.ps_no:
        trx.ps_no = _new_ref("PS")

    fee_head_name = f"Online Fee ({trx.gateway_name})"
    if trx.fee_bill_id:
        bill = db.query(StudentFeeBill).filter(StudentFeeBill.id == trx.fee_bill_id).first()
        if bill:
            apply_bill_payment(db, bill, paid_amount)
            fee_head = db.query(FeeHead).filter(FeeHead.id == bill.fee_head_id).first()
            if fee_head:
                fee_head_name = fee_head.name

    if account is not None:
        trx.ledger_account_id = account.id
        post_day_book_entry(
            db=db,
            institution_id=trx.institution_id,
            entry_date=trx.payment_date,
            account=account,
            entry_type="Cash Receipt",
            head_name=fee_head_name,
            amount=paid_amount,
            recorded_by=f"Gateway:{trx.gateway_name}",
            description=f"Inv {trx.inv_no} / Trx {gateway_trx_id}",
            reference_type="payment_transaction",
            reference_id=trx.id,
        )

    student = db.query(Student).filter(Student.id == trx.student_id).first()
    if send_sms and student and student.mobile:
        db.add(
            SMSLog(
                institution_id=trx.institution_id,
                recipient_mobile=student.mobile,
                message_text=(
                    f"Online Payment BDT {paid_amount} via {trx.gateway_name} confirmed "
                    f"for {student.name} (Inv: {trx.inv_no})."
                ),
                category="online_payment",
                status="sent",
                provider=settings.SMS_PROVIDER_MODE,
            )
        )

    db.commit()
    db.refresh(trx)
    return trx
