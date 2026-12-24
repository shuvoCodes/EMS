"""Add audit, settings, OTP, grading, guardian, device, and holiday tables.

Revision ID: 5d91e4a2c8b7
Revises: 3cf2a7e1b9d4
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "5d91e4a2c8b7"
down_revision: Union[str, Sequence[str], None] = "3cf2a7e1b9d4"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    from app.core.database import Base
    import app.models  # noqa: F401

    Base.metadata.create_all(bind=op.get_bind())

    inspector = sa.inspect(op.get_bind())
    cert_columns = {column["name"] for column in inspector.get_columns("certificate_records")}
    if "is_void" not in cert_columns:
        op.add_column(
            "certificate_records",
            sa.Column(
                "is_void",
                sa.Boolean(),
                server_default=sa.false(),
                nullable=False,
            ),
        )


def downgrade() -> None:
    inspector = sa.inspect(op.get_bind())
    cert_columns = {column["name"] for column in inspector.get_columns("certificate_records")}
    if "is_void" in cert_columns:
        op.drop_column("certificate_records", "is_void")

    for table in ("holidays", "push_devices", "guardian_links", "grading_scales",
                  "password_reset_otps", "institution_settings", "audit_logs"):
        op.drop_table(table)
