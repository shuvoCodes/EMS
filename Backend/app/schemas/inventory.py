"""Schemas for inventory items, sales, and institutional fixed assets."""

from datetime import date
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field


class InventoryItemCreate(BaseModel):
    sku: str
    name: str
    category: str = "General"
    unit_price: Decimal = Field(..., ge=0)
    stock_quantity: int = Field(default=0, ge=0)
    reorder_level: int = Field(default=10, ge=0)


class InventoryItemOut(InventoryItemCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
    institution_id: int


class InventorySaleCreate(BaseModel):
    item_id: int
    student_id: int | None = None
    buyer_name: str
    quantity: int = Field(..., gt=0)
    ledger_account_id: int
    day_book_head: str = "Inventory Sale"
    sale_date: date | None = None


class InventorySaleOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    item_id: int
    student_id: int | None = None
    buyer_name: str
    quantity: int
    unit_price: Decimal
    total_amount: Decimal
    sale_date: date
    day_book_head: str
    voucher_no: str


class AssetItemCreate(BaseModel):
    asset_code: str
    name: str
    category: str
    purchase_date: date | None = None
    purchase_value: Decimal = Decimal("0.00")
    condition: str = "Good"
    location: str | None = None
    assigned_to: str | None = None
    notes: str | None = None


class AssetItemOut(AssetItemCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
    institution_id: int
