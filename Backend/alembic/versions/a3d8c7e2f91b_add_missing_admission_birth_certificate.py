"""Add missing admission birth certificate column.

Revision ID: a3d8c7e2f91b
Revises: 60df1dcc6450
Create Date: 2026-12-24

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "a3d8c7e2f91b"
down_revision: Union[str, Sequence[str], None] = "60df1dcc6450"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def _column_exists() -> bool:
    inspector = sa.inspect(op.get_bind())
    return "birth_certificate_no" in {
        column["name"] for column in inspector.get_columns("admission_applications")
    }


def upgrade() -> None:
    if not _column_exists():
        op.add_column(
            "admission_applications",
            sa.Column("birth_certificate_no", sa.BigInteger(), nullable=True),
        )


def downgrade() -> None:
    if _column_exists():
        op.drop_column("admission_applications", "birth_certificate_no")
