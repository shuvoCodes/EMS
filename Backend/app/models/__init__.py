"""ORM model registry exporting all domain models."""

from app.models.academic import (
    AcademicCalendarEvent,
    AcademicGroup,
    AcademicYear,
    ClassRoutine,
    Medium,
    SchoolClass,
    Section,
    Shift,
    Subject,
)
from app.models.auth_tenant import Institution, User
from app.models.documents import CertificateRecord, Notice, SMSLog
from app.models.exam import Exam, ExamMark, ExamSchedule, ResultSnapshot
from app.models.finance import (
    DayBookEntry,
    FeeHead,
    LedgerAccount,
    PaymentTransaction,
    StudentFeeBill,
)
from app.models.hr import (
    Employee,
    EmployeeAttendance,
    LeaveApplication,
    PayrollRecord,
    StudentAttendance,
)
from app.models.inventory import AssetItem, InventoryItem, InventorySale
from app.models.student import AdmissionApplication, Student

__all__ = [
    "AcademicCalendarEvent",
    "AcademicGroup",
    "AcademicYear",
    "AdmissionApplication",
    "AssetItem",
    "CertificateRecord",
    "ClassRoutine",
    "DayBookEntry",
    "Employee",
    "EmployeeAttendance",
    "Exam",
    "ExamMark",
    "ExamSchedule",
    "FeeHead",
    "Institution",
    "InventoryItem",
    "InventorySale",
    "LeaveApplication",
    "LedgerAccount",
    "Medium",
    "Notice",
    "PaymentTransaction",
    "PayrollRecord",
    "ResultSnapshot",
    "SMSLog",
    "SchoolClass",
    "Section",
    "Shift",
    "Student",
    "StudentAttendance",
    "StudentFeeBill",
    "Subject",
    "User",
]
