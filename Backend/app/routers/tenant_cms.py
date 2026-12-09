"""Multi-institution profile, website CMS, and visitor analytics endpoints."""

from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status

from app.core.deps import ADMIN_ROLES, CurrentUser, DBSession, require_roles
from app.models.auth_tenant import Institution, User
from app.schemas.auth_tenant import InstitutionCMSUpdate, InstitutionCreate, InstitutionOut

router = APIRouter(prefix="/api/v1/institutions", tags=["Website CMS & Multi-Institution"])


@router.post("", response_model=InstitutionOut, status_code=status.HTTP_201_CREATED)
def create_institution(
    body: InstitutionCreate,
    db: DBSession,
    _admin: Annotated[User, Depends(require_roles("admin"))],
) -> InstitutionOut:
    """Register a new tenant institution."""
    if db.query(Institution).filter(Institution.code == body.code).first():
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Institution code already exists")
    inst = Institution(**body.model_dump())
    db.add(inst)
    db.commit()
    db.refresh(inst)
    return InstitutionOut.model_validate(inst)


@router.get("/public/{code}", response_model=InstitutionOut)
def get_public_website_cms(code: str, db: DBSession, track_visit: bool = True) -> InstitutionOut:
    """Public institutional website CMS payload with visitor counter tracking."""
    inst = db.query(Institution).filter(Institution.code == code, Institution.is_active.is_(True)).first()
    if not inst:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Institution not found")
    if track_visit:
        inst.visitor_today += 1
        inst.visitor_weekly += 1
        inst.visitor_monthly += 1
        inst.visitor_total += 1
        db.commit()
        db.refresh(inst)
    return InstitutionOut.model_validate(inst)


@router.get("/current", response_model=InstitutionOut)
def get_current_institution(current_user: CurrentUser, db: DBSession) -> InstitutionOut:
    """Get the authenticated user's institution profile & CMS settings."""
    inst = db.query(Institution).filter(Institution.id == current_user.institution_id).first()
    if not inst:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Institution not found")
    return InstitutionOut.model_validate(inst)


@router.put("/current/cms", response_model=InstitutionOut)
def update_institution_cms(
    body: InstitutionCMSUpdate,
    db: DBSession,
    current_user: Annotated[User, Depends(require_roles(*ADMIN_ROLES))],
) -> InstitutionOut:
    """Update hero banners, chairman/director/principal speeches, video, galleries, and metadata."""
    inst = db.query(Institution).filter(Institution.id == current_user.institution_id).first()
    if not inst:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Institution not found")
    for field, value in body.model_dump(exclude_unset=True).items():
        setattr(inst, field, value)
    db.commit()
    db.refresh(inst)
    return InstitutionOut.model_validate(inst)


@router.get("/current/analytics")
def get_visitor_analytics(current_user: CurrentUser, db: DBSession) -> dict[str, int | str]:
    """Return website visitor counters (Today, Weekly, Monthly, Total)."""
    inst = db.query(Institution).filter(Institution.id == current_user.institution_id).first()
    if not inst:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Institution not found")
    return {
        "institution": inst.name,
        "today": inst.visitor_today,
        "weekly": inst.visitor_weekly,
        "monthly": inst.visitor_monthly,
        "total": inst.visitor_total,
    }
