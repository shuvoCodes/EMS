"""FastAPI application entrypoint for Edu Expert — Education Management System."""

from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

import app.models  # noqa: F401  Ensure all ORM models register with Base.metadata
from app.core.config import get_settings
from app.core.database import Base, SessionLocal, engine
from app.core.deps import DBSession
from app.routers import (
    additional,
    academic,
    accounts,
    attendance_leave,
    auth,
    documents,
    exams_results,
    fees_payments,
    hr_payroll,
    inventory_assets,
    mobile,
    notices_sms,
    students_admissions,
    tenant_cms,
)
from app.services.seed import seed_initial_data

settings = get_settings()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Initialize schema tables and seed default demo records on startup."""
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_initial_data(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description=(
        "Complete Education Management System (Edu Expert) backend covering all 26 core modules "
        "with OAuth2PasswordRequestForm JWT authentication."
    ),
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(tenant_cms.router)
app.include_router(academic.router)
app.include_router(students_admissions.router)
app.include_router(hr_payroll.router)
app.include_router(attendance_leave.router)
app.include_router(exams_results.router)
app.include_router(fees_payments.router)
app.include_router(accounts.router)
app.include_router(inventory_assets.router)
app.include_router(documents.router)
app.include_router(notices_sms.router)
app.include_router(mobile.router)
app.include_router(additional.router)

Path("uploads").mkdir(exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")


@app.get("/health", tags=["Health"])
def health_check() -> dict[str, str]:
    """Liveness check endpoint."""
    return {"status": "ok", "service": settings.APP_NAME, "version": settings.APP_VERSION}


@app.get("/health/ready", tags=["Health"])
def readiness_check(db: DBSession) -> dict[str, str]:
    """Readiness check that verifies database connectivity."""
    from sqlalchemy import text

    db.execute(text("SELECT 1"))
    return {"status": "ready", "database": "ok"}
