"""Accounting Ledger, multi-bank/bKash accounts, vouchers, and balanced Day Book Report."""

from datetime import date
from decimal import Decimal
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status

from app.core.deps import FINANCE_ROLES, CurrentUser, DBSession, require_roles
from app.models.auth_tenant import User
from app.models.finance import DayBookEntry, LedgerAccount
from app.schemas.finance import (
    DayBookEntryOut,
    DayBookVoucherCreate,
    LedgerAccountCreate,
    LedgerAccountOut,
)
from app.services.finance_service import post_day_book_entry

router = APIRouter(prefix="/api/v1/accounts", tags=["Accounts & Day Book Ledger"])


@router.post("/ledger-accounts", response_model=LedgerAccountOut, status_code=status.HTTP_201_CREATED)
def create_ledger_account(
    body: LedgerAccountCreate,
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*FINANCE_ROLES))],
) -> LedgerAccountOut:
    """Create Cash In Hand, Bank, or MFS (bKash/Nagad) ledger account."""
    acct = LedgerAccount(
        institution_id=current_user.institution_id,
        name=body.name,
        account_type=body.account_type,
        account_number=body.account_number,
        opening_balance=body.opening_balance,
        current_balance=body.opening_balance,
    )
    db.add(acct)
    db.commit()
    db.refresh(acct)
    return LedgerAccountOut.model_validate(acct)


@router.get("/ledger-accounts", response_model=list[LedgerAccountOut])
def list_ledger_accounts(
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*FINANCE_ROLES))],
) -> list[LedgerAccountOut]:
    rows = db.query(LedgerAccount).filter(LedgerAccount.institution_id == current_user.institution_id).all()
    return [LedgerAccountOut.model_validate(r) for r in rows]


@router.post("/vouchers", response_model=list[DayBookEntryOut], status_code=status.HTTP_201_CREATED)
def create_day_book_voucher(
    body: DayBookVoucherCreate,
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*FINANCE_ROLES))],
) -> list[DayBookEntryOut]:
    """Post Cash Receipt, Expense (Conveyance/Entertainment/etc.), Bank Deposit, or Cash Withdraw."""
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

    target_account = None
    if body.target_account_id is not None:
        target_account = (
            db.query(LedgerAccount)
            .filter(
                LedgerAccount.id == body.target_account_id,
                LedgerAccount.institution_id == current_user.institution_id,
            )
            .first()
        )
        if not target_account:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Target ledger account not found")

    entries = post_day_book_entry(
        db=db,
        institution_id=current_user.institution_id,
        entry_date=body.entry_date or date.today(),
        account=account,
        entry_type=body.entry_type,
        head_name=body.head_name,
        amount=body.amount,
        recorded_by=current_user.full_name,
        description=body.description,
        target_account=target_account,
    )
    db.commit()
    for e in entries:
        db.refresh(e)
    return [DayBookEntryOut.model_validate(e) for e in entries]


@router.get("/day-book")
def get_day_book_report(
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*FINANCE_ROLES))],
    start_date: date | None = None,
    end_date: date | None = None,
) -> dict:
    """Double-sided Day Book reconciliation: Opening Balance + Receipts = Expenses + Closing Balance."""
    accounts = (
        db.query(LedgerAccount)
        .filter(LedgerAccount.institution_id == current_user.institution_id)
        .all()
    )

    # Prior entries before start_date adjust the opening balance for that period
    initial_opening = sum((Decimal(a.opening_balance) for a in accounts), Decimal("0.00"))
    prior_net = Decimal("0.00")
    if start_date is not None:
        prior_entries = (
            db.query(DayBookEntry)
            .filter(
                DayBookEntry.institution_id == current_user.institution_id,
                DayBookEntry.entry_date < start_date,
            )
            .all()
        )
        prior_net = sum(
            (Decimal(e.debit_amount) - Decimal(e.credit_amount) for e in prior_entries),
            Decimal("0.00"),
        )
    period_opening = initial_opening + prior_net

    query = db.query(DayBookEntry).filter(
        DayBookEntry.institution_id == current_user.institution_id
    )
    if start_date is not None:
        query = query.filter(DayBookEntry.entry_date >= start_date)
    if end_date is not None:
        query = query.filter(DayBookEntry.entry_date <= end_date)
    entries = query.order_by(DayBookEntry.entry_date.asc(), DayBookEntry.id.asc()).all()

    receipts = [e for e in entries if e.entry_type == "Cash Receipt"]
    expenses = [e for e in entries if e.entry_type == "Expense"]
    transfers = [e for e in entries if e.entry_type in ("Bank Deposit", "Cash Withdraw")]

    total_receipts = sum((Decimal(e.debit_amount) for e in receipts), Decimal("0.00"))
    total_expenses = sum((Decimal(e.credit_amount) for e in expenses), Decimal("0.00"))
    period_closing = period_opening + total_receipts - total_expenses

    cash_in_hand = sum(
        (Decimal(a.current_balance) for a in accounts if a.account_type == "cash"),
        Decimal("0.00"),
    )
    cash_at_bank = sum(
        (Decimal(a.current_balance) for a in accounts if a.account_type != "cash"),
        Decimal("0.00"),
    )

    return {
        "opening_balance": float(period_opening),
        "total_receipts": float(total_receipts),
        "total_expenses": float(total_expenses),
        "closing_balance": float(period_closing),
        "is_balanced": (period_opening + total_receipts) == (total_expenses + period_closing),
        "account_balances": {
            "cash_in_hand": float(cash_in_hand),
            "cash_at_bank_and_mfs": float(cash_at_bank),
            "accounts": [LedgerAccountOut.model_validate(a).model_dump() for a in accounts],
        },
        "receipts": [DayBookEntryOut.model_validate(e).model_dump() for e in receipts],
        "expenses": [DayBookEntryOut.model_validate(e).model_dump() for e in expenses],
        "transfers": [DayBookEntryOut.model_validate(e).model_dump() for e in transfers],
    }
