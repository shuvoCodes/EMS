"""add Student and employee's new column

Revision ID: 60df1dcc6450
Revises: 2a13dc74b902
Create Date: 2026-12-22 11:58:20.152329

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '60df1dcc6450'
down_revision: Union[str, Sequence[str], None] = '2a13dc74b902'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None



def upgrade() -> None:
    # These columns are added by revision 2a13dc74b902.
    # Keep this revision as a no-op so existing revision history remains valid.
    pass


def downgrade() -> None:
    # No schema changes are made by this revision.
    pass
