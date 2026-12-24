"""Rename academic calendar event date and add end date.

Revision ID: b7c29e4f1a03
Revises: 161235d9b622
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "b7c29e4f1a03"
down_revision: Union[str, Sequence[str], None] = "161235d9b622"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    table = "academic_calendar_events"

    if table not in inspector.get_table_names():
        raise RuntimeError(
            "academic_calendar_events does not exist. Create the application schema first."
        )

    columns = {column["name"] for column in inspector.get_columns(table)}
    if "event_date" in columns and "start_event_date" not in columns:
        op.alter_column(table, "event_date", new_column_name="start_event_date")
        columns.remove("event_date")
        columns.add("start_event_date")

    if "start_event_date" not in columns:
        raise RuntimeError(
            "academic_calendar_events has neither event_date nor start_event_date."
        )

    if "end_event_date" not in columns:
        op.add_column(table, sa.Column("end_event_date", sa.Date(), nullable=True))


def downgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    table = "academic_calendar_events"
    columns = {column["name"] for column in inspector.get_columns(table)}

    if "end_event_date" in columns:
        op.drop_column(table, "end_event_date")
    if "start_event_date" in columns and "event_date" not in columns:
        op.alter_column(table, "start_event_date", new_column_name="event_date")
