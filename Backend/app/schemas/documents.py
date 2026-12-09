"""Schemas for certificates (TC, Testimonial, Prottoyon Potro), notices, and SMS logs."""

from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, Field


class CertificateCreate(BaseModel):
    student_id: int
    certificate_type: str = Field(..., pattern="^(TC|Testimonial|ProttoyonPotro)$")
    issue_date: date | None = None
    ssc_board: str | None = None
    ssc_center: str | None = None
    ssc_roll: str | None = None
    ssc_reg_no: str | None = None
    ssc_session: str | None = None
    ssc_gpa: str | None = None
    leaving_reason: str | None = None
    conduct_remark: str | None = "Good moral character"
    body_text: str | None = None


class CertificateOut(CertificateCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
    institution_id: int
    serial_no: str


class NoticeCreate(BaseModel):
    title: str
    content: str
    target_audience: str = Field(default="all", pattern="^(all|teachers|students|staff)$")
    is_ticker: bool = True
    is_published: bool = True


class NoticeOut(NoticeCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
    institution_id: int
    published_at: datetime
    published_by: str | None = None


class SMSBroadcastRequest(BaseModel):
    mobiles: list[str] | None = None
    class_id: int | None = None
    message_text: str = Field(..., min_length=2, max_length=500)
    category: str = "broadcast"


class SMSLogOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    recipient_mobile: str
    message_text: str
    category: str
    status: str
    provider: str
    sent_at: datetime
