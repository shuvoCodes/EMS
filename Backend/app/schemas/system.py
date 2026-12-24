"""Schemas for operational feature surfaces."""

from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, Field


class UploadOut(BaseModel):
    url: str
    filename: str
    content_type: str


class InstitutionSettingsIn(BaseModel):
    sms_config: dict[str, Any] | None = None
    payment_config: dict[str, Any] | None = None
    grading_scale: dict[str, Any] | None = None
    weekly_off: list[str] | None = None
    auto_sms: dict[str, Any] | None = None


class InstitutionSettingsOut(InstitutionSettingsIn):
    model_config = ConfigDict(from_attributes=True)
    id: int
    institution_id: int


class ForgotPasswordRequest(BaseModel):
    username: str


class ResetPasswordRequest(BaseModel):
    username: str
    otp: str = Field(..., min_length=6, max_length=6)
    new_password: str = Field(..., min_length=4, max_length=128)


class AuditLogOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    institution_id: int
    actor_user_id: int | None
    actor_name: str | None
    action: str
    entity_type: str
    entity_id: int | None
    details: dict[str, Any] | None
    created_at: datetime


class GradingScaleIn(BaseModel):
    name: str
    scale: dict[str, Any]
    is_active: bool = True


class GradingScaleOut(GradingScaleIn):
    model_config = ConfigDict(from_attributes=True)
    id: int
    institution_id: int


class GuardianLinkIn(BaseModel):
    guardian_user_id: int
    relationship: str = "Guardian"


class PushDeviceIn(BaseModel):
    token: str
    platform: str = Field(..., pattern="^(android|ios|web)$")


class HolidayIn(BaseModel):
    holiday_date: datetime
    name: str
    is_weekly_off: bool = False
