"""Add user profile image URL.

Revision ID: b4f1a8d2e6c3
Revises: a3d8c7e2f91b
Create Date: 2026-12-24

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "b4f1a8d2e6c3"
down_revision: Union[str, Sequence[str], None] = "a3d8c7e2f91b"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "users",
        sa.Column("profile_image_url", sa.String(length=255), nullable=True),
    )


def downgrade() -> None:
    op.drop_column("users", "profile_image_url")
