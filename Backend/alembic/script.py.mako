"""${message}

Revision ID: ${up_revision}
Revises: ${down_revision | comma,n}
Create Date: ${create_date}

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
${imports if imports else ""}

# revision identifiers, used by Alembic.
revision: str = ${repr(up_revision)}
down_revision: Union[str, Sequence[str], None] = ${repr(down_revision)}
branch_labels: Union[str, Sequence[str], None] = ${repr(branch_labels)}
depends_on: Union[str, Sequence[str], None] = ${repr(depends_on)}



def upgrade() -> None:
    op.alter_column(
        "students",
        "dob",
        existing_type=sa.Date(),
        nullable=False
    )
    op.add_column(
        "students",
        sa.Column("birth_certificate_no", sa.Integer(), nullable=False)
    )

    op.add_column(
        "employees",
        sa.Column("nid", sa.Integer(), nullable=False)
    )


def downgrade() -> None:
    op.alter_column(
        "students",
        "dob",
        existing_type=sa.Date(),
        nullable=True
    )
