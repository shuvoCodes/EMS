"""Fee billing, counter & online payments (bKash/Nagad/CellFin/SSLCommerz), and Day Book accounting."""

from datetime import date, datetime
from decimal import Decimal

from sqlalchemy import Boolean, Date, DateTime, ForeignKey, Integer, Numeric, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base
from app.models.base import InstitutionScopedMixin, TimestampMixin


class FeeHead(TimestampMixin, InstitutionScopedMixin, Base):
    """Fee item head (Tuition Fee, Tiffin Fee, Admission Fee, etc.)."""

    __tablename__ = "fee_heads"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    code: Mapped[str] = mapped_column(String(40), nullable=False, index=True)
    default_amount: Mapped[Decimal] = mapped_column(Numeric(12, 2), default=Decimal("0.00"), nullable=False)
    is_monthly: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)


class StudentFeeBill(TimestampMixin, InstitutionScopedMixin, Base):
    """Individual student fee bill per fee head and month/event."""

    __tablename__ = "student_fee_bills"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    student_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("students.id", ondelete="CASCADE"), nullable=False, index=True
    )
    academic_year_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("academic_years.id", ondelete="CASCADE"), nullable=False, index=True
    )
    fee_head_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("fee_heads.id", ondelete="CASCADE"), nullable=False, index=True
    )
    billing_month: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    billing_label: Mapped[str] = mapped_column(String(60), nullable=False)

    fee_amount: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    waiver_amount: Mapped[Decimal] = mapped_column(Numeric(12, 2), default=Decimal("0.00"), nullable=False)
    fine_amount: Mapped[Decimal] = mapped_column(Numeric(12, 2), default=Decimal("0.00"), nullable=False)
    paid_amount: Mapped[Decimal] = mapped_column(Numeric(12, 2), default=Decimal("0.00"), nullable=False)
    due_amount: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    uspc: Mapped[Decimal] = mapped_column(Numeric(12, 2), default=Decimal("0.00"), nullable=False)
    payment_adjust: Mapped[Decimal] = mapped_column(Numeric(12, 2), default=Decimal("0.00"), nullable=False)
    admission_fee: Mapped[Decimal | None] = mapped_column(Numeric(12, 2), nullable=True)
    food_allowance: Mapped[Decimal | None] = mapped_column(Numeric(12, 2), nullable=True)
    egg_khash_expense: Mapped[Decimal | None] = mapped_column(Numeric(12, 2), nullable=True)
    miscellaneous_expense: Mapped[Decimal | None] = mapped_column(Numeric(12, 2), nullable=True)
    status: Mapped[str] = mapped_column(String(20), default="unpaid", nullable=False, index=True)


class LedgerAccount(TimestampMixin, InstitutionScopedMixin, Base):
    """Cash In Hand, Bank Accounts, and Mobile Financial Accounts (bKash/Nagad/etc.)."""

    __tablename__ = "ledger_accounts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    account_type: Mapped[str] = mapped_column(String(30), nullable=False, default="cash")
    account_number: Mapped[str | None] = mapped_column(String(80))
    opening_balance: Mapped[Decimal] = mapped_column(Numeric(14, 2), default=Decimal("0.00"), nullable=False)
    current_balance: Mapped[Decimal] = mapped_column(Numeric(14, 2), default=Decimal("0.00"), nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)


class PaymentTransaction(TimestampMixin, InstitutionScopedMixin, Base):
    """Fee payment transaction from web counter or online gateway."""

    __tablename__ = "payment_transactions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    student_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("students.id", ondelete="CASCADE"), nullable=False, index=True
    )
    fee_bill_id: Mapped[int | None] = mapped_column(
        Integer, ForeignKey("student_fee_bills.id", ondelete="SET NULL"), nullable=True
    )
    ledger_account_id: Mapped[int | None] = mapped_column(
        Integer, ForeignKey("ledger_accounts.id", ondelete="SET NULL"), nullable=True
    )

    slip_no: Mapped[str] = mapped_column(String(60), unique=True, nullable=False, index=True)
    inv_no: Mapped[str | None] = mapped_column(String(60), unique=True, nullable=True, index=True)
    ps_no: Mapped[str | None] = mapped_column(String(60), nullable=True)
    inv_date: Mapped[date | None] = mapped_column(Date)

    payment_channel: Mapped[str] = mapped_column(String(30), nullable=False, default="Cash")
    gateway_name: Mapped[str | None] = mapped_column(String(30))
    gateway_trx_id: Mapped[str | None] = mapped_column(String(100), unique=True, nullable=True)
    is_online: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    paid_amount: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    in_words: Mapped[str] = mapped_column(String(255), nullable=False)
    payment_date: Mapped[date] = mapped_column(Date, nullable=False, index=True)
    status: Mapped[str] = mapped_column(String(20), default="Paid", nullable=False, index=True)

    received_by: Mapped[str] = mapped_column(String(120), nullable=False)
    paid_by: Mapped[str] = mapped_column(String(120), nullable=False)
    payment_note: Mapped[str | None] = mapped_column(Text)
    send_sms: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    verified_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))


class DayBookEntry(TimestampMixin, InstitutionScopedMixin, Base):
    """Double-sided Day Book ledger entry (Receipts, Deposits/Withdrawals, Expenses)."""

    __tablename__ = "day_book_entries"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    entry_date: Mapped[date] = mapped_column(Date, nullable=False, index=True)
    ledger_account_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("ledger_accounts.id", ondelete="CASCADE"), nullable=False, index=True
    )
    entry_type: Mapped[str] = mapped_column(String(30), nullable=False, index=True)
    head_name: Mapped[str] = mapped_column(String(120), nullable=False)
    voucher_no: Mapped[str] = mapped_column(String(60), unique=True, nullable=False, index=True)
    debit_amount: Mapped[Decimal] = mapped_column(Numeric(14, 2), default=Decimal("0.00"), nullable=False)
    credit_amount: Mapped[Decimal] = mapped_column(Numeric(14, 2), default=Decimal("0.00"), nullable=False)
    description: Mapped[str | None] = mapped_column(Text)
    reference_type: Mapped[str | None] = mapped_column(String(40))
    reference_id: Mapped[int | None] = mapped_column(Integer)
    recorded_by: Mapped[str] = mapped_column(String(120), nullable=False)
