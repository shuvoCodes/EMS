"""Schemas for HR employees, student/employee attendance, leave, and payroll."""

from datetime import date, datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field


class EmployeeCreate(BaseModel):
    employee_code: str | None = None
    name: str
    designation: str
    department: str | None = None
    blood_group: str | None = None
    dob: date | None = None
    nid : int
    mobile: str
    email: str | None = None
    photo_url: str | None = None
    work_status: str = "On Duty"
    base_salary: Decimal = Decimal("0.00")
    joining_date: date | None = None
    is_active: bool = True


class EmployeeOut(EmployeeCreate):
    model_config = ConfigDict(from_attributes=True)
    # NID is optional in the employee table and may be absent on older records.
    nid: int | None = None
    id: int
    institution_id: int
    employee_code: str


class StudentAttendanceEntry(BaseModel):
    student_id: int
    status: str = Field(..., pattern="^(Present|Absent)$")
    is_late: bool = False
    remarks: str | None = None


class StudentAttendanceBulkMark(BaseModel):
    academic_year_id: int
    class_id: int
    section_id: int | None = None
    attendance_date: date
    records: list[StudentAttendanceEntry]


class StudentAttendanceOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    student_id: int
    class_id: int
    section_id: int | None = None
    attendance_date: date
    status: str
    is_late: bool
    remarks: str | None = None


class EmployeePunchRequest(BaseModel):
    employee_id: int | None = None
    attendance_date: date | None = None
    remark: str | None = None


class EmployeeAttendanceOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    employee_id: int
    attendance_date: date
    status: str
    in_time: datetime | None = None
    out_time: datetime | None = None
    worked_hours: Decimal
    is_late: bool
    remark: str | None = None


class LeaveCreate(BaseModel):
    employee_id: int | None = None
    leave_type: str = "Casual Leave (CL)"
    leave_from: date
    leave_to: date
    reason: str


class LeaveReview(BaseModel):
    status: str = Field(..., pattern="^(approved|cancelled)$")
    review_note: str | None = None


class LeaveOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    institution_id: int
    employee_id: int
    leave_type: str
    leave_from: date
    leave_to: date
    leave_days: int
    reason: str
    status: str
    review_note: str | None = None


class PayrollGenerateRequest(BaseModel):
    salary_year: int
    salary_month: int = Field(..., ge=1, le=12)
    employee_id: int | None = None
    allowances: Decimal = Decimal("0.00")
    deductions: Decimal = Decimal("0.00")


class PayrollPayRequest(BaseModel):
    ledger_account_id: int
    payment_date: date | None = None


class PayrollOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    institution_id: int
    employee_id: int
    salary_year: int
    salary_month: int
    basic_salary: Decimal
    allowances: Decimal
    deductions: Decimal
    net_salary: Decimal
    status: str
    payment_date: date | None = None
    voucher_ref: str | None = None
