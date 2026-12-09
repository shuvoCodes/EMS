"""HR Employee directory and Payroll management endpoints."""

from datetime import date
from decimal import Decimal
from typing import Annotated
import uuid

from fastapi import APIRouter, Depends, HTTPException, status

from app.core.deps import ADMIN_ROLES, FINANCE_ROLES, STAFF_ROLES, CurrentUser, DBSession, require_roles
from app.models.auth_tenant import User
from app.models.finance import LedgerAccount
from app.models.hr import Employee, PayrollRecord
from app.schemas.hr import (
    EmployeeCreate,
    EmployeeOut,
    PayrollGenerateRequest,
    PayrollOut,
    PayrollPayRequest,
)
from app.services.finance_service import post_day_book_entry

router = APIRouter(prefix="/api/v1/hr", tags=["HR & Payroll"])


@router.post("/employees", response_model=EmployeeOut, status_code=status.HTTP_201_CREATED)
def create_employee(
    body: EmployeeCreate,
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))],
) -> EmployeeOut:
    data = body.model_dump()
    if not data.get("employee_code"):
        data["employee_code"] = f"e{uuid.uuid4().hex[:9]}"
    emp = Employee(institution_id=current_user.institution_id, **data)
    db.add(emp)
    db.commit()
    db.refresh(emp)
    return EmployeeOut.model_validate(emp)


@router.get("/employees", response_model=list[EmployeeOut])
def list_employees(
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*STAFF_ROLES))],
    work_status: str | None = None,
) -> list[EmployeeOut]:
    query = db.query(Employee).filter(Employee.institution_id == current_user.institution_id)
    if work_status:
        query = query.filter(Employee.work_status == work_status)
    return [EmployeeOut.model_validate(e) for e in query.order_by(Employee.id.asc()).all()]


@router.get("/employees/{employee_id}", response_model=EmployeeOut)
def get_employee(
    employee_id: int,
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*STAFF_ROLES))],
) -> EmployeeOut:
    emp = (
        db.query(Employee)
        .filter(Employee.id == employee_id, Employee.institution_id == current_user.institution_id)
        .first()
    )
    if not emp:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Employee not found")
    return EmployeeOut.model_validate(emp)


@router.post("/payroll/generate", response_model=list[PayrollOut], status_code=status.HTTP_201_CREATED)
def generate_payroll(
    body: PayrollGenerateRequest,
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*FINANCE_ROLES))],
) -> list[PayrollOut]:
    """Generate monthly payroll records for one employee or all active employees."""
    query = db.query(Employee).filter(
        Employee.institution_id == current_user.institution_id,
        Employee.is_active.is_(True),
    )
    if body.employee_id is not None:
        query = query.filter(Employee.id == body.employee_id)
    employees = query.all()
    if not employees:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No matching active employees")

    created: list[PayrollRecord] = []
    for emp in employees:
        existing = (
            db.query(PayrollRecord)
            .filter(
                PayrollRecord.employee_id == emp.id,
                PayrollRecord.salary_year == body.salary_year,
                PayrollRecord.salary_month == body.salary_month,
            )
            .first()
        )
        if existing:
            created.append(existing)
            continue
        net_salary = Decimal(emp.base_salary) + body.allowances - body.deductions
        rec = PayrollRecord(
            institution_id=current_user.institution_id,
            employee_id=emp.id,
            salary_year=body.salary_year,
            salary_month=body.salary_month,
            basic_salary=emp.base_salary,
            allowances=body.allowances,
            deductions=body.deductions,
            net_salary=max(Decimal("0.00"), net_salary),
            status="draft",
        )
        db.add(rec)
        created.append(rec)

    db.commit()
    for rec in created:
        db.refresh(rec)
    return [PayrollOut.model_validate(r) for r in created]


@router.get("/payroll", response_model=list[PayrollOut])
def list_payroll(
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*FINANCE_ROLES))],
    salary_year: int | None = None,
    salary_month: int | None = None,
) -> list[PayrollOut]:
    query = db.query(PayrollRecord).filter(
        PayrollRecord.institution_id == current_user.institution_id
    )
    if salary_year is not None:
        query = query.filter(PayrollRecord.salary_year == salary_year)
    if salary_month is not None:
        query = query.filter(PayrollRecord.salary_month == salary_month)
    return [PayrollOut.model_validate(r) for r in query.order_by(PayrollRecord.id.desc()).all()]


@router.post("/payroll/{payroll_id}/pay", response_model=PayrollOut)
def pay_payroll(
    payroll_id: int,
    body: PayrollPayRequest,
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*FINANCE_ROLES))],
) -> PayrollOut:
    """Pay a generated salary record and post an Expense entry to the Day Book."""
    rec = (
        db.query(PayrollRecord)
        .filter(
            PayrollRecord.id == payroll_id,
            PayrollRecord.institution_id == current_user.institution_id,
        )
        .first()
    )
    if not rec:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Payroll record not found")
    if rec.status == "paid":
        return PayrollOut.model_validate(rec)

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

    pay_date = body.payment_date or date.today()
    emp = db.query(Employee).filter(Employee.id == rec.employee_id).first()
    entries = post_day_book_entry(
        db=db,
        institution_id=current_user.institution_id,
        entry_date=pay_date,
        account=account,
        entry_type="Expense",
        head_name="Staff Salary / Payroll",
        amount=Decimal(rec.net_salary),
        recorded_by=current_user.full_name,
        description=f"Salary {rec.salary_month}/{rec.salary_year} - {emp.name if emp else rec.employee_id}",
        reference_type="payroll_record",
        reference_id=rec.id,
    )
    rec.status = "paid"
    rec.payment_date = pay_date
    rec.voucher_ref = entries[0].voucher_no if entries else None
    db.commit()
    db.refresh(rec)
    return PayrollOut.model_validate(rec)
