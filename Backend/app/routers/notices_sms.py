"""Institutional notice board feeds and SMS broadcast/logs."""

from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status

from app.core.config import get_settings
from app.core.deps import ADMIN_ROLES, STAFF_ROLES, CurrentUser, DBSession, require_roles
from app.models.auth_tenant import Institution, User
from app.models.documents import Notice, SMSLog
from app.models.student import Student
from app.schemas.documents import NoticeCreate, NoticeOut, SMSBroadcastRequest, SMSLogOut

router = APIRouter(prefix="/api/v1", tags=["Notices & SMS Services"])
settings = get_settings()


@router.post("/notices", response_model=NoticeOut, status_code=status.HTTP_201_CREATED)
def create_notice(
    body: NoticeCreate,
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))],
) -> NoticeOut:
    notice = Notice(
        institution_id=current_user.institution_id,
        published_by=current_user.full_name,
        **body.model_dump(),
    )
    db.add(notice)
    db.commit()
    db.refresh(notice)
    return NoticeOut.model_validate(notice)


@router.get("/notices", response_model=list[NoticeOut])
def list_notices(
    current_user: CurrentUser,
    db: DBSession,
    audience: str | None = None,
) -> list[NoticeOut]:
    query = db.query(Notice).filter(
        Notice.institution_id == current_user.institution_id,
        Notice.is_published.is_(True),
    )
    if audience:
        query = query.filter(Notice.target_audience.in_(["all", audience]))
    return [NoticeOut.model_validate(n) for n in query.order_by(Notice.published_at.desc()).all()]


@router.get("/notices/public", response_model=list[NoticeOut])
def public_website_notices_default(db: DBSession) -> list[NoticeOut]:
    """Public notices for the default active institution on this single-site deployment."""
    inst = db.query(Institution).filter(Institution.is_active.is_(True)).order_by(Institution.id).first()
    if not inst:
        return []
    rows = (
        db.query(Notice)
        .filter(
            Notice.institution_id == inst.id,
            Notice.is_published.is_(True),
            Notice.target_audience == "all",
        )
        .order_by(Notice.published_at.desc())
        .limit(20)
        .all()
    )
    return [NoticeOut.model_validate(n) for n in rows]


@router.get("/notices/public/{institution_code}", response_model=list[NoticeOut])
def public_website_notices(institution_code: str, db: DBSession) -> list[NoticeOut]:
    """Public website latest notices & ticker feed."""
    inst = db.query(Institution).filter(Institution.code == institution_code).first()
    if not inst:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Institution not found")
    rows = (
        db.query(Notice)
        .filter(
            Notice.institution_id == inst.id,
            Notice.is_published.is_(True),
            Notice.target_audience == "all",
        )
        .order_by(Notice.published_at.desc())
        .limit(20)
        .all()
    )
    return [NoticeOut.model_validate(n) for n in rows]


@router.post("/sms/broadcast", response_model=list[SMSLogOut], status_code=status.HTTP_201_CREATED)
def send_sms_broadcast(
    body: SMSBroadcastRequest,
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))],
) -> list[SMSLogOut]:
    """Dispatch SMS broadcast to explicit mobile list or all active students in a class."""
    targets: list[str] = list(body.mobiles or [])
    if body.class_id is not None:
        students = (
            db.query(Student)
            .filter(
                Student.institution_id == current_user.institution_id,
                Student.class_id == body.class_id,
                Student.is_active.is_(True),
            )
            .all()
        )
        targets.extend([s.mobile for s in students if s.mobile])

    unique_targets = list(dict.fromkeys(targets))
    if not unique_targets:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No recipient mobiles provided")

    logs: list[SMSLog] = []
    for mobile in unique_targets:
        log = SMSLog(
            institution_id=current_user.institution_id,
            recipient_mobile=mobile,
            message_text=body.message_text,
            category=body.category,
            status="sent",
            provider=settings.SMS_PROVIDER_MODE,
        )
        db.add(log)
        logs.append(log)

    db.commit()
    for log in logs:
        db.refresh(log)
    return [SMSLogOut.model_validate(l) for l in logs]


@router.get("/sms/logs", response_model=list[SMSLogOut])
def list_sms_logs(
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*STAFF_ROLES))],
) -> list[SMSLogOut]:
    rows = (
        db.query(SMSLog)
        .filter(SMSLog.institution_id == current_user.institution_id)
        .order_by(SMSLog.id.desc())
        .limit(100)
        .all()
    )
    return [SMSLogOut.model_validate(r) for r in rows]
