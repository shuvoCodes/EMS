"""Inventory stock, Inventory/Logo Sales (linked to Day Book), and Fixed Asset Registry."""

from datetime import date
from decimal import Decimal
from typing import Annotated
import uuid

from fastapi import APIRouter, Depends, HTTPException, status

from app.core.deps import ADMIN_ROLES, FINANCE_ROLES, STAFF_ROLES, CurrentUser, DBSession, require_roles
from app.models.auth_tenant import User
from app.models.finance import LedgerAccount
from app.models.inventory import AssetItem, InventoryItem, InventorySale
from app.schemas.inventory import (
    AssetItemCreate,
    AssetItemOut,
    InventoryItemCreate,
    InventoryItemOut,
    InventorySaleCreate,
    InventorySaleOut,
)
from app.services.finance_service import post_day_book_entry

router = APIRouter(prefix="/api/v1", tags=["Inventory & Fixed Assets"])


@router.post("/inventory/items", response_model=InventoryItemOut, status_code=status.HTTP_201_CREATED)
def create_inventory_item(
    body: InventoryItemCreate,
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))],
) -> InventoryItemOut:
    item = InventoryItem(institution_id=current_user.institution_id, **body.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return InventoryItemOut.model_validate(item)


@router.get("/inventory/items", response_model=list[InventoryItemOut])
def list_inventory_items(
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*STAFF_ROLES))],
) -> list[InventoryItemOut]:
    rows = db.query(InventoryItem).filter(InventoryItem.institution_id == current_user.institution_id).all()
    return [InventoryItemOut.model_validate(r) for r in rows]


@router.post("/inventory/sales", response_model=InventorySaleOut, status_code=status.HTTP_201_CREATED)
def record_inventory_sale(
    body: InventorySaleCreate,
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*FINANCE_ROLES))],
) -> InventorySaleOut:
    """Sell inventory (e.g., Uniform/Logo/Book), decrement stock, and post Cash Receipt to Day Book."""
    item = (
        db.query(InventoryItem)
        .filter(InventoryItem.id == body.item_id, InventoryItem.institution_id == current_user.institution_id)
        .first()
    )
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Inventory item not found")
    if item.stock_quantity < body.quantity:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Insufficient stock quantity")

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

    sale_dt = body.sale_date or date.today()
    total_amount = Decimal(item.unit_price) * Decimal(body.quantity)
    item.stock_quantity -= body.quantity

    voucher_no = f"INV-{uuid.uuid4().hex[:8].upper()}"
    sale = InventorySale(
        institution_id=current_user.institution_id,
        item_id=item.id,
        student_id=body.student_id,
        buyer_name=body.buyer_name,
        quantity=body.quantity,
        unit_price=item.unit_price,
        total_amount=total_amount,
        sale_date=sale_dt,
        day_book_head=body.day_book_head,
        voucher_no=voucher_no,
    )
    db.add(sale)
    db.flush()

    post_day_book_entry(
        db=db,
        institution_id=current_user.institution_id,
        entry_date=sale_dt,
        account=account,
        entry_type="Cash Receipt",
        head_name=body.day_book_head,
        amount=total_amount,
        recorded_by=current_user.full_name,
        description=f"{item.name} x{body.quantity} sold to {body.buyer_name}",
        reference_type="inventory_sale",
        reference_id=sale.id,
    )
    db.commit()
    db.refresh(sale)
    return InventorySaleOut.model_validate(sale)


@router.post("/assets", response_model=AssetItemOut, status_code=status.HTTP_201_CREATED)
def create_asset(
    body: AssetItemCreate,
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))],
) -> AssetItemOut:
    asset = AssetItem(institution_id=current_user.institution_id, **body.model_dump())
    db.add(asset)
    db.commit()
    db.refresh(asset)
    return AssetItemOut.model_validate(asset)


@router.get("/assets", response_model=list[AssetItemOut])
def list_assets(
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*STAFF_ROLES))],
) -> list[AssetItemOut]:
    rows = db.query(AssetItem).filter(AssetItem.institution_id == current_user.institution_id).all()
    return [AssetItemOut.model_validate(r) for r in rows]
