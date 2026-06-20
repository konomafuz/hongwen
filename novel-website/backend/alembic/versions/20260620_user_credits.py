"""add user credits fields

Revision ID: 20260620_user_credits
Revises: 20260618_workflow_plugins
Create Date: 2026-06-20 00:00:00.000000
"""

from alembic import op
import sqlalchemy as sa


revision = "20260620_user_credits"
down_revision = "20260618_workflow_plugins"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "users",
        sa.Column("credits", sa.Integer(), server_default="0", nullable=False),
    )
    op.add_column(
        "users",
        sa.Column("last_credits_reset_date", sa.Date(), nullable=True),
    )


def downgrade() -> None:
    op.drop_column("users", "last_credits_reset_date")
    op.drop_column("users", "credits")
