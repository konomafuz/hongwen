"""add project agent fields

Revision ID: 20260617_project_agent_fields
Revises: 9ef5b7dd02be
Create Date: 2026-06-17
"""

from alembic import op
import sqlalchemy as sa


revision = "20260617_project_agent_fields"
down_revision = "9ef5b7dd02be"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("projects", sa.Column("book_type", sa.String(length=50), nullable=False, server_default="female_novel"))
    op.add_column("projects", sa.Column("format", sa.String(length=50), nullable=False, server_default="novel"))
    op.add_column("projects", sa.Column("writing_style", sa.String(length=80), nullable=False, server_default="modern_romance"))
    op.add_column("projects", sa.Column("workflow_id", sa.String(length=120), nullable=False, server_default="official_novel_v1"))


def downgrade() -> None:
    op.drop_column("projects", "workflow_id")
    op.drop_column("projects", "writing_style")
    op.drop_column("projects", "format")
    op.drop_column("projects", "book_type")
