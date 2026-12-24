"""rename event date and add end event date

Revision ID: 161235d9b622
Revises: 
Create Date: 2026-12-19 19:25:36.718414

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '161235d9b622'
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # This is the first migration in this repository. Create the schema from
    # the current ORM metadata instead of altering a legacy `events` table
    # that does not exist in this application.
    from app.core.database import Base
    import app.models  # noqa: F401 — register every model

    bind = op.get_bind()
    Base.metadata.create_all(bind=bind)


def downgrade() -> None:
    from app.core.database import Base
    import app.models  # noqa: F401 — register every model

    bind = op.get_bind()
    Base.metadata.drop_all(bind=bind)
