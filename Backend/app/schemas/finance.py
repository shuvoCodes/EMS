"""Schemas for fee billing, counter collection, online gateways, and Day Book accounting."""

from datetime import date, datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field


class FeeHeadCreate(BaseModel):
    name: str
    code: str
    default_amount: Decimal = Decimal("0.00")
    is_monthly: bool = True


class FeeHeadOut(FeeHeadCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
    institution_id: int


class FeeBillGenerateRequest(BaseModel):
    academic_year_id: int
    class_id: int | None = None
    student_id: int | None = None
    fee_head_id: int
    billing_month: int = Field(..., ge=1, le=12)
    billing_label: str | None = None
    fee_amount: Decimal | None = None
    waiver_amount: Decimal = Decimal("0.00")
    fine_amount: Decimal = Decimal("0.00")
    admission_fee: Decimal | None = None
    food_allowance: Decimal | None = None
    egg_khash_expense: Decimal | None = None
    miscellaneous_expense: Decimal | None = None


class FeeBillAdjustRequest(BaseModel):
    waiver_amount: Decimal | None = None
    fine_amount: Decimal | None = None
    uspc: Decimal | None = None
    payment_adjust: Decimal | None = None
    admission_fee: Decimal | None = None
    food_allowance: Decimal | None = None
    egg_khash_expense: Decimal | None = None
    miscellaneous_expense: Decimal | None = None


class FeeBillOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    student_id: int
    academic_year_id: int
    fee_head_id: int
    billing_month: int
    billing_label: str
    fee_amount: Decimal
    waiver_amount: Decimal
    fine_amount: Decimal
    paid_amount: Decimal
    due_amount: Decimal
    uspc: Decimal
    payment_adjust: Decimal
    admission_fee: Decimal | None
    food_allowance: Decimal | None
    egg_khash_expense: Decimal | None
    miscellaneous_expense: Decimal | None
    status: str


class CounterPaymentRequest(BaseModel):
    student_id: int
    fee_bill_id: int | None = None
    ledger_account_id: int
    paid_amount: Decimal = Field(..., gt=0)
    payment_channel: str = "Cash"
    paid_by: str = "Guardian/Student"
    payment_date: date | None = None
    payment_note: str | None = None
    send_sms: bool = False


class OnlinePaymentInitiateRequest(BaseModel):
    student_id: int
    fee_bill_id: int
    gateway_name: str = Field(..., pattern="^(bKash|Nagad|CellFin|SSLCommerz)$")
    paid_amount: Decimal = Field(..., gt=0)
    paid_by: str = "Guardian/Student"


class OnlinePaymentWebhookRequest(BaseModel):
    inv_no: str
    gateway_name: str = Field(..., pattern="^(bKash|Nagad|CellFin|SSLCommerz)$")
    gateway_trx_id: str
    status: str = Field(..., pattern="^(Paid|Failed|Cancelled)$")
    paid_amount: Decimal
    ledger_account_id: int | None = None
    send_sms: bool = True


class PaymentTransactionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    student_id: int
    fee_bill_id: int | None = None
    ledger_account_id: int | None = None
    slip_no: str
    inv_no: str | None = None
    ps_no: str | None = None
    inv_date: date | None = None
    payment_channel: str
    gateway_name: str | None = None
    gateway_trx_id: str | None = None
    is_online: bool
    paid_amount: Decimal
    in_words: str
    payment_date: date
    status: str
    received_by: str
    paid_by: str
    payment_note: str | None = None
    send_sms: bool
    verified_at: datetime | None = None


class LedgerAccountCreate(BaseModel):
    name: str
    account_type: str = Field(default="cash", pattern="^(cash|bank|bkash|nagad|mfs)$")
    account_number: str | None = None
    opening_balance: Decimal = Decimal("0.00")


class LedgerAccountOut(LedgerAccountCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
    institution_id: int
    current_balance: Decimal
    is_active: bool


class DayBookVoucherCreate(BaseModel):
    entry_date: date | None = None
    ledger_account_id: int
    entry_type: str = Field(
        ..., pattern="^(Cash Receipt|Expense|Bank Deposit|Cash Withdraw)$"
    )
    head_name: str
    amount: Decimal = Field(..., gt=0)
    target_account_id: int | None = None
    description: str | None = None


class DayBookEntryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    entry_date: date
    ledger_account_id: int
    entry_type: str
    head_name: str
    voucher_no: str
    debit_amount: Decimal
    credit_amount: Decimal
    description: str | None = None
    reference_type: str | None = None
    reference_id: int | None = None
    recorded_by: str
