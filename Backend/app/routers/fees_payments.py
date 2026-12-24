"""Fee structure, student billing, counter & online payments (bKash/Nagad/CellFin/SSLCommerz), and reports."""

from calendar import month_name
from collections import defaultdict
from datetime import date
from decimal import Decimal
from typing import Annotated
import uuid

from fastapi import APIRouter, Depends, Header, HTTPException, Response, status

from app.core.config import get_settings
from app.core.deps import ADMIN_ROLES, FINANCE_ROLES, CurrentUser, DBSession, require_roles
from app.core.utils import number_to_words_bdt
from app.models.academic import SchoolClass
from app.models.auth_tenant import Institution, User
from app.models.finance import FeeHead, LedgerAccount, PaymentTransaction, StudentFeeBill
from app.models.student import Student
from app.schemas.finance import (
    CounterPaymentRequest,
    FeeBillAdjustRequest,
    FeeBillGenerateRequest,
    FeeBillOut,
    FeeHeadCreate,
    FeeHeadOut,
    OnlinePaymentInitiateRequest,
    OnlinePaymentWebhookRequest,
    PaymentTransactionOut,
)
from app.services.finance_service import (
    calculate_bill_net_payable,
    record_counter_payment,
    settle_online_webhook,
)
from app.services.pdf_service import build_payment_slip_pdf

router = APIRouter(prefix="/api/v1", tags=["Fees & Payments"])
settings = get_settings()


@router.post("/fees/heads", response_model=FeeHeadOut, status_code=status.HTTP_201_CREATED)
def create_fee_head(
    body: FeeHeadCreate,
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*FINANCE_ROLES))],
) -> FeeHeadOut:
    head = FeeHead(institution_id=current_user.institution_id, **body.model_dump())
    db.add(head)
    db.commit()
    db.refresh(head)
    return FeeHeadOut.model_validate(head)


@router.get("/fees/heads", response_model=list[FeeHeadOut])
def list_fee_heads(current_user: CurrentUser, db: DBSession) -> list[FeeHeadOut]:
    rows = db.query(FeeHead).filter(FeeHead.institution_id == current_user.institution_id).all()
    return [FeeHeadOut.model_validate(r) for r in rows]


@router.post("/fees/bills/generate", response_model=list[FeeBillOut], status_code=status.HTTP_201_CREATED)
def generate_fee_bills(
    body: FeeBillGenerateRequest,
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*FINANCE_ROLES))],
) -> list[FeeBillOut]:
    """Generate monthly or event student fee bills for a student or entire class."""
    fee_head = (
        db.query(FeeHead)
        .filter(FeeHead.id == body.fee_head_id, FeeHead.institution_id == current_user.institution_id)
        .first()
    )
    if not fee_head:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Fee head not found")

    query = db.query(Student).filter(
        Student.institution_id == current_user.institution_id,
        Student.academic_year_id == body.academic_year_id,
        Student.is_active.is_(True),
    )
    if body.student_id is not None:
        query = query.filter(Student.id == body.student_id)
    elif body.class_id is not None:
        query = query.filter(Student.class_id == body.class_id)
    students = query.all()
    if not students:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No matching students found")

    amount = body.fee_amount if body.fee_amount is not None else Decimal(fee_head.default_amount)
    label = body.billing_label or month_name[body.billing_month]
    due = calculate_bill_net_payable(
        fee_amount=amount,
        waiver_amount=body.waiver_amount,
        fine_amount=body.fine_amount,
        payment_adjust=Decimal("0.00"),
        admission_fee=body.admission_fee,
        food_allowance=body.food_allowance,
        egg_khash_expense=body.egg_khash_expense,
        miscellaneous_expense=body.miscellaneous_expense,
    )

    created: list[StudentFeeBill] = []
    for st in students:
        bill = StudentFeeBill(
            institution_id=current_user.institution_id,
            student_id=st.id,
            academic_year_id=body.academic_year_id,
            fee_head_id=fee_head.id,
            billing_month=body.billing_month,
            billing_label=label,
            fee_amount=amount,
            waiver_amount=body.waiver_amount,
            fine_amount=body.fine_amount,
            paid_amount=Decimal("0.00"),
            due_amount=due,
            admission_fee=body.admission_fee,
            food_allowance=body.food_allowance,
            egg_khash_expense=body.egg_khash_expense,
            miscellaneous_expense=body.miscellaneous_expense,
            status="unpaid" if due > 0 else "paid",
        )
        db.add(bill)
        created.append(bill)

    db.commit()
    for b in created:
        db.refresh(b)
    return [FeeBillOut.model_validate(b) for b in created]


@router.patch("/fees/bills/{bill_id}/adjust", response_model=FeeBillOut)
def adjust_fee_bill(
    bill_id: int,
    body: FeeBillAdjustRequest,
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*FINANCE_ROLES))],
) -> FeeBillOut:
    """Apply Waiver, Fine/Extra Payment, USPC, or Payment Adjust to a student bill."""
    bill = (
        db.query(StudentFeeBill)
        .filter(StudentFeeBill.id == bill_id, StudentFeeBill.institution_id == current_user.institution_id)
        .first()
    )
    if not bill:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Fee bill not found")

    for field, value in body.model_dump(exclude_unset=True).items():
        setattr(bill, field, value)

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
    bill.due_amount = max(Decimal("0.00"), net_payable - Decimal(bill.paid_amount))
    bill.status = "paid" if bill.due_amount == 0 else ("partial" if bill.paid_amount > 0 else "unpaid")
    db.commit()
    db.refresh(bill)
    return FeeBillOut.model_validate(bill)


@router.get("/fees/bills", response_model=list[FeeBillOut])
def list_fee_bills(
    current_user: CurrentUser,
    db: DBSession,
    student_id: int | None = None,
    academic_year_id: int | None = None,
    status_filter: str | None = None,
) -> list[FeeBillOut]:
    query = db.query(StudentFeeBill).filter(
        StudentFeeBill.institution_id == current_user.institution_id
    )
    if student_id is not None:
        query = query.filter(StudentFeeBill.student_id == student_id)
    if academic_year_id is not None:
        query = query.filter(StudentFeeBill.academic_year_id == academic_year_id)
    if status_filter:
        query = query.filter(StudentFeeBill.status == status_filter)
    return [FeeBillOut.model_validate(b) for b in query.order_by(StudentFeeBill.billing_month.asc()).all()]


@router.get("/fees/reports/detail-payment-status")
def detail_payment_status_report(
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*FINANCE_ROLES))],
    academic_year_id: int,
    class_id: int | None = None,
) -> list[dict]:
    """Annual 12-month student-by-student Paid/Due matrix (Detail Payment Status)."""
    st_query = db.query(Student).filter(
        Student.institution_id == current_user.institution_id,
        Student.academic_year_id == academic_year_id,
    )
    if class_id is not None:
        st_query = st_query.filter(Student.class_id == class_id)
    students = st_query.order_by(Student.class_roll.asc()).all()

    bills = (
        db.query(StudentFeeBill)
        .filter(
            StudentFeeBill.institution_id == current_user.institution_id,
            StudentFeeBill.academic_year_id == academic_year_id,
        )
        .all()
    )
    bills_by_student: dict[int, list[StudentFeeBill]] = defaultdict(list)
    for b in bills:
        bills_by_student[b.student_id].append(b)

    report: list[dict] = []
    for st in students:
        st_bills = bills_by_student.get(st.id, [])
        monthly = {m: {"paid": 0.0, "due": 0.0} for m in range(1, 13)}
        total_paid = Decimal("0.00")
        total_dues = Decimal("0.00")
        for b in st_bills:
            m = min(12, max(1, b.billing_month))
            monthly[m]["paid"] += float(b.paid_amount)
            monthly[m]["due"] += float(b.due_amount)
            total_paid += Decimal(b.paid_amount)
            total_dues += Decimal(b.due_amount)
        report.append(
            {
                "student_id": st.id,
                "student_code": st.student_code,
                "name": st.name,
                "class_roll": st.class_roll,
                "months": {month_name[m]: monthly[m] for m in range(1, 13)},
                "total_paid": float(total_paid),
                "total_dues": float(total_dues),
                "gross_total": float(total_paid + total_dues),
            }
        )
    return report


@router.get("/fees/reports/collection")
def payment_collection_report(
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*FINANCE_ROLES))],
    start_date: date | None = None,
    end_date: date | None = None,
) -> dict:
    """Payment Collection Report audit trail (Slip No, Date, Received By, Paid By, Paid Amount)."""
    query = db.query(PaymentTransaction).filter(
        PaymentTransaction.institution_id == current_user.institution_id,
        PaymentTransaction.status == "Paid",
    )
    if start_date is not None:
        query = query.filter(PaymentTransaction.payment_date >= start_date)
    if end_date is not None:
        query = query.filter(PaymentTransaction.payment_date <= end_date)
    rows = query.order_by(PaymentTransaction.payment_date.desc(), PaymentTransaction.id.desc()).all()
    total_paid = sum((Decimal(r.paid_amount) for r in rows), Decimal("0.00"))
    return {
        "count": len(rows),
        "total_paid_bdt": float(total_paid),
        "transactions": [PaymentTransactionOut.model_validate(r).model_dump() for r in rows],
    }


@router.post("/payments/counter", response_model=PaymentTransactionOut, status_code=status.HTTP_201_CREATED)
def collect_counter_payment(
    body: CounterPaymentRequest,
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*FINANCE_ROLES))],
) -> PaymentTransactionOut:
    """Record a counter fee collection with Slip No, In-Word amount, Day Book entry & optional SMS."""
    student = (
        db.query(Student)
        .filter(Student.id == body.student_id, Student.institution_id == current_user.institution_id)
        .first()
    )
    if not student:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Student not found")

    account = (
        db.query(LedgerAccount)
        .filter(
            LedgerAccount.id == body.ledger_account_id,
            LedgerAccount.institution_id == current_user.institution_id,
        )
        .first()
    )
    if not account:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ledger account not found")

    bill = None
    if body.fee_bill_id is not None:
        bill = (
            db.query(StudentFeeBill)
            .filter(
                StudentFeeBill.id == body.fee_bill_id,
                StudentFeeBill.student_id == student.id,
            )
            .first()
        )
        if not bill:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Fee bill not found")

    trx = record_counter_payment(
        db=db,
        institution_id=current_user.institution_id,
        student=student,
        account=account,
        paid_amount=body.paid_amount,
        received_by=current_user.full_name,
        paid_by=body.paid_by,
        payment_channel=body.payment_channel,
        payment_date=body.payment_date or date.today(),
        payment_note=body.payment_note,
        send_sms=body.send_sms,
        bill=bill,
    )
    return PaymentTransactionOut.model_validate(trx)


@router.post("/payments/online/initiate")
def initiate_online_payment(
    body: OnlinePaymentInitiateRequest,
    current_user: CurrentUser,
    db: DBSession,
) -> dict:
    """Initiate checkout via bKash, Nagad, CellFin, or SSLCommerz (generates Inv No & PS No)."""
    student = (
        db.query(Student)
        .filter(Student.id == body.student_id, Student.institution_id == current_user.institution_id)
        .first()
    )
    if not student:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Student not found")

    bill = (
        db.query(StudentFeeBill)
        .filter(StudentFeeBill.id == body.fee_bill_id, StudentFeeBill.student_id == student.id)
        .first()
    )
    if not bill:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Fee bill not found")

    inv_no = f"INV-{uuid.uuid4().hex[:8].upper()}"
    ps_no = f"PS-{uuid.uuid4().hex[:8].upper()}"
    trx = PaymentTransaction(
        institution_id=current_user.institution_id,
        student_id=student.id,
        fee_bill_id=bill.id,
        slip_no=f"ONL-{uuid.uuid4().hex[:8].upper()}",
        inv_no=inv_no,
        ps_no=ps_no,
        inv_date=date.today(),
        payment_channel=body.gateway_name,
        gateway_name=body.gateway_name,
        is_online=True,
        paid_amount=body.paid_amount,
        in_words=number_to_words_bdt(body.paid_amount),
        payment_date=date.today(),
        status="Pending",
        received_by=f"Gateway:{body.gateway_name}",
        paid_by=body.paid_by,
    )
    db.add(trx)
    db.commit()
    db.refresh(trx)
    return {
        "transaction_id": trx.id,
        "inv_no": inv_no,
        "ps_no": ps_no,
        "gateway_name": body.gateway_name,
        "amount": float(body.paid_amount),
        "checkout_url": f"https://sandbox.eduexpert24.com/pay/{body.gateway_name.lower()}/{inv_no}",
        "status": trx.status,
    }


@router.post("/payments/online/webhook", response_model=PaymentTransactionOut)
def online_payment_webhook(
    body: OnlinePaymentWebhookRequest,
    db: DBSession,
    x_webhook_secret: Annotated[str | None, Header()] = None,
) -> PaymentTransactionOut:
    """Idempotent webhook/IPN callback for bKash, Nagad, CellFin, and SSLCommerz."""
    if x_webhook_secret != settings.PAYMENT_GATEWAY_WEBHOOK_SECRET:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid webhook signature")

    trx = (
        db.query(PaymentTransaction)
        .filter(
            PaymentTransaction.inv_no == body.inv_no,
            PaymentTransaction.gateway_name == body.gateway_name,
        )
        .first()
    )
    if not trx:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Invoice transaction not found")

    account = None
    if body.ledger_account_id is not None:
        account = (
            db.query(LedgerAccount)
            .filter(
                LedgerAccount.id == body.ledger_account_id,
                LedgerAccount.institution_id == trx.institution_id,
            )
            .first()
        )
    if account is None:
        # Fallback to gateway-matching or default account
        account = (
            db.query(LedgerAccount)
            .filter(LedgerAccount.institution_id == trx.institution_id)
            .order_by(LedgerAccount.id.asc())
            .first()
        )

    settled = settle_online_webhook(
        db=db,
        trx=trx,
        gateway_trx_id=body.gateway_trx_id,
        webhook_status=body.status,
        paid_amount=body.paid_amount,
        account=account,
        send_sms=body.send_sms,
    )
    return PaymentTransactionOut.model_validate(settled)


@router.get("/payments/{payment_id}/pos-receipt")
def get_pos_receipt(payment_id: int, current_user: CurrentUser, db: DBSession) -> dict:
    """Return compact POS thermal print receipt payload."""
    trx = (
        db.query(PaymentTransaction)
        .filter(
            PaymentTransaction.id == payment_id,
            PaymentTransaction.institution_id == current_user.institution_id,
        )
        .first()
    )
    if not trx:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Payment transaction not found")
    inst = db.query(Institution).filter(Institution.id == current_user.institution_id).first()
    student = db.query(Student).filter(Student.id == trx.student_id).first()
    return {
        "institution": inst.name if inst else "Edu Expert",
        "slip_no": trx.slip_no,
        "date": str(trx.payment_date),
        "student_name": student.name if student else "",
        "student_code": student.student_code if student else "",
        "channel": trx.payment_channel,
        "paid_amount": float(trx.paid_amount),
        "in_words": trx.in_words,
        "received_by": trx.received_by,
        "paid_by": trx.paid_by,
    }


@router.get("/payments/{payment_id}/pdf")
def download_payment_slip_pdf(payment_id: int, current_user: CurrentUser, db: DBSession) -> Response:
    """Download dual-copy Payment Slip PDF."""
    trx = (
        db.query(PaymentTransaction)
        .filter(
            PaymentTransaction.id == payment_id,
            PaymentTransaction.institution_id == current_user.institution_id,
        )
        .first()
    )
    if not trx:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Payment transaction not found")
    inst = db.query(Institution).filter(Institution.id == current_user.institution_id).first()
    student = db.query(Student).filter(Student.id == trx.student_id).first()
    cls = db.query(SchoolClass).filter(SchoolClass.id == student.class_id).first() if student else None
    pdf_bytes = build_payment_slip_pdf(inst, student, trx, cls.name if cls else "N/A")
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'inline; filename="payment_slip_{trx.slip_no}.pdf"'},
    )
