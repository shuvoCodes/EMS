"""Schemas for admission applications and enrolled student profiles."""

from datetime import date

from pydantic import BaseModel, ConfigDict


class AdmissionCreate(BaseModel):
    academic_year_id: int
    medium_id: int | None = None
    shift_id: int | None = None
    class_id: int
    group_id: int | None = None
    admission_type: str = "New"
    student_type: str = "Regular"
    student_name: str
    father_name: str
    mother_name: str
    dob: date
    birth_certificate_no: int
    gender: str | None = None
    religion: str | None = None
    blood_group: str | None = None
    mobile: str
    email: str | None = None
    address: str | None = None
    photo_url: str | None = None
    previous_school: str | None = None


class AdmissionOut(AdmissionCreate):
    model_config = ConfigDict(from_attributes=True)
    dob: date | None = None
    birth_certificate_no: int | None = None
    id: int
    institution_id: int
    application_no: str
    status: str
    remarks: str | None = None
    enrolled_student_id: int | None = None


class AdmissionDecision(BaseModel):
    status: str
    section_id: int | None = None
    class_roll: int | None = None
    remarks: str | None = None


class StudentCreate(BaseModel):
    student_code: str | None = None
    user_code: str | None = None
    class_roll: int
    name: str
    father_name: str
    mother_name: str
    dob: date
    birth_certificate_no: int
    gender: str | None = None
    religion: str | None = None
    blood_group: str | None = None
    mobile: str
    email: str | None = None
    address: str | None = None
    photo_url: str | None = None
    is_active: bool = True
    admission_type: str = "New"
    student_type: str = "Regular"
    academic_year_id: int
    medium_id: int | None = None
    shift_id: int | None = None
    class_id: int
    section_id: int | None = None
    group_id: int | None = None
    fourth_subject_id: int | None = None


class StudentUpdate(BaseModel):
    class_roll: int | None = None
    name: str | None = None
    father_name: str | None = None
    mother_name: str | None = None
    dob: date | None = None
    birth_certificate_no: int | None = None
    gender: str | None = None
    religion: str | None = None
    blood_group: str | None = None
    mobile: str | None = None
    email: str | None = None
    address: str | None = None
    photo_url: str | None = None
    is_active: bool | None = None
    section_id: int | None = None
    group_id: int | None = None
    fourth_subject_id: int | None = None


class StudentOut(StudentCreate):
    model_config = ConfigDict(from_attributes=True)
    # Existing student records may predate collection of a date of birth.
    dob: date | None = None
    birth_certificate_no: int | None = None
    id: int
    institution_id: int
    student_code: str
