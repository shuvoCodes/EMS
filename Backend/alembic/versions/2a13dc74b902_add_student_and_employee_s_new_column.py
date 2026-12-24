"""add Student and employee's new column

Revision ID: 2a13dc74b902
Revises: 5d91e4a2c8b7
Create Date: 2026-12-22 11:53:16.579534

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '2a13dc74b902'
down_revision: Union[str, Sequence[str], None] = '5d91e4a2c8b7'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None



def upgrade() -> None:
    op.add_column(
        "admission_applications",
        sa.Column("birth_certificate_no", sa.BigInteger(), nullable=True)
    )
    op.add_column(
        "students",
        sa.Column("birth_certificate_no", sa.BigInteger(), nullable=True)
    )
    op.add_column(
        "employees",
        sa.Column("nid", sa.BigInteger(), nullable=True)
    )


def downgrade() -> None:
    op.drop_column("employees", "nid")
    op.drop_column("students", "birth_certificate_no")
    op.drop_column("admission_applications", "birth_certificate_no")
