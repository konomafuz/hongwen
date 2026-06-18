"""add workflow plugin fields

Revision ID: 20260618_workflow_plugins
Revises: 20260617_project_agent_fields
Create Date: 2026-06-18 00:00:00.000000
"""

from alembic import op
import sqlalchemy as sa


revision = "20260618_workflow_plugins"
down_revision = "20260617_project_agent_fields"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("workflow_definitions", sa.Column("book_types", sa.JSON(), nullable=True))
    op.add_column(
        "workflow_definitions",
        sa.Column("intervention_mode", sa.String(length=40), server_default="milestone", nullable=False),
    )
    op.add_column(
        "workflow_definitions",
        sa.Column("source", sa.String(length=80), server_default="official", nullable=False),
    )
    op.add_column("workflow_definitions", sa.Column("owner_user_id", sa.Integer(), nullable=True))
    op.create_index(
        op.f("ix_workflow_definitions_owner_user_id"),
        "workflow_definitions",
        ["owner_user_id"],
        unique=False,
    )
    op.add_column("workflow_steps", sa.Column("artifact_kind", sa.String(length=80), nullable=True))
    op.add_column("workflow_steps", sa.Column("auto_next", sa.Boolean(), server_default=sa.true(), nullable=False))


def downgrade() -> None:
    op.drop_column("workflow_steps", "auto_next")
    op.drop_column("workflow_steps", "artifact_kind")
    op.drop_index(op.f("ix_workflow_definitions_owner_user_id"), table_name="workflow_definitions")
    op.drop_column("workflow_definitions", "owner_user_id")
    op.drop_column("workflow_definitions", "source")
    op.drop_column("workflow_definitions", "intervention_mode")
    op.drop_column("workflow_definitions", "book_types")
