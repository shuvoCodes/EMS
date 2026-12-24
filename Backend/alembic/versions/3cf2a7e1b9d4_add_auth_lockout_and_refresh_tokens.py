"""Add login lockout fields and revocable refresh tokens.

Revision ID: 3cf2a7e1b9d4
Revises: b7c29e4f1a03
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "3cf2a7e1b9d4"
down_revision: Union[str, Sequence[str], None] = "b7c29e4f1a03"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    user_columns = {column["name"] for column in inspector.get_columns("users")}

    if "failed_login_count" not in user_columns:
        op.add_column(
            "users",
            sa.Column(
                "failed_login_count",
                sa.Integer(),
                server_default="0",
                nullable=False,
            ),
        )
    if "locked_until" not in user_columns:
        op.add_column(
            "users",
            sa.Column("locked_until", sa.DateTime(timezone=True), nullable=True),
        )

    if "refresh_tokens" not in inspector.get_table_names():
        op.create_table(
            "refresh_tokens",
            sa.Column("id", sa.Integer(), primary_key=True),
            sa.Column("jti", sa.String(length=36), nullable=False),
            sa.Column("user_id", sa.Integer(), nullable=False),
            sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False),
            sa.Column(
                "revoked",
                sa.Boolean(),
                server_default=sa.false(),
                nullable=False,
            ),
            sa.Column("replaced_by_jti", sa.String(length=36), nullable=True),
            sa.Column(
                "created_at",
                sa.DateTime(timezone=True),
                server_default=sa.func.now(),
                nullable=False,
            ),
            sa.Column(
                "updated_at",
                sa.DateTime(timezone=True),
                server_default=sa.func.now(),
                nullable=False,
            ),
            sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
            sa.UniqueConstraint("jti", name="uq_refresh_tokens_jti"),
        )
        op.create_index("ix_refresh_tokens_id", "refresh_tokens", ["id"])
        op.create_index("ix_refresh_tokens_jti", "refresh_tokens", ["jti"])
        op.create_index("ix_refresh_tokens_user_id", "refresh_tokens", ["user_id"])


def downgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if "refresh_tokens" in inspector.get_table_names():
        op.drop_index("ix_refresh_tokens_user_id", table_name="refresh_tokens")
        op.drop_index("ix_refresh_tokens_jti", table_name="refresh_tokens")
        op.drop_index("ix_refresh_tokens_id", table_name="refresh_tokens")
        op.drop_table("refresh_tokens")

    user_columns = {column["name"] for column in inspector.get_columns("users")}
    if "locked_until" in user_columns:
        op.drop_column("users", "locked_until")
    if "failed_login_count" in user_columns:
        op.drop_column("users", "failed_login_count")
