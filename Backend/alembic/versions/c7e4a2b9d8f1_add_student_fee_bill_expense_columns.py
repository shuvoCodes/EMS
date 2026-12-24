"""Add nullable expense columns to student fee bills.

Revision ID: c7e4a2b9d8f1
Revises: b4f1a8d2e6c3
Create Date: 2026-12-24

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "c7e4a2b9d8f1"
down_revision: Union[str, Sequence[str], None] = "b4f1a8d2e6c3"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "student_fee_bills",
        sa.Column("admission_fee", sa.Numeric(precision=12, scale=2), nullable=True),
    )
    op.add_column(
        "student_fee_bills",
        sa.Column("food_allowance", sa.Numeric(precision=12, scale=2), nullable=True),
    )
    op.add_column(
        "student_fee_bills",
        sa.Column("egg_khash_expense", sa.Numeric(precision=12, scale=2), nullable=True),
    )
    op.add_column(
        "student_fee_bills",
        sa.Column("miscellaneous_expense", sa.Numeric(precision=12, scale=2), nullable=True),
    )


def downgrade() -> None:
    op.drop_column("student_fee_bills", "miscellaneous_expense")
    op.drop_column("student_fee_bills", "egg_khash_expense")
    op.drop_column("student_fee_bills", "food_allowance")
    op.drop_column("student_fee_bills", "admission_fee")
