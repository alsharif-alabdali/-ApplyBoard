"""Add is_locked to columns and repair default columns per board

Revision ID: 20260718_001
Revises: 20260717_001
Create Date: 2026-07-18 00:00:00.000000
"""

from alembic import op
import sqlalchemy as sa
from sqlalchemy import table, column as sa_column


revision = "20260718_001"
down_revision = "20260717_001"
branch_labels = None
depends_on = None

DEFAULT_COLUMN_NAMES = ["Researching", "Applied", "Interview", "Offer", "Rejected"]


def upgrade() -> None:
    op.add_column(
        "columns",
        sa.Column("is_locked", sa.Boolean(), nullable=False, server_default=sa.false()),
    )

    bind = op.get_bind()
    columns_table = table(
        "columns",
        sa_column("id", sa.Integer),
        sa_column("board_id", sa.Integer),
        sa_column("name", sa.String),
        sa_column("position", sa.Integer),
        sa_column("is_locked", sa.Boolean),
        sa_column("created_at", sa.DateTime),
    )
    boards_table = table("boards", sa_column("id", sa.Integer))

    board_ids = [row[0] for row in bind.execute(sa.select(boards_table.c.id))]

    for board_id in board_ids:
        existing = bind.execute(
            sa.select(columns_table.c.id, columns_table.c.name, columns_table.c.position)
            .where(columns_table.c.board_id == board_id)
            .order_by(columns_table.c.position)
        ).fetchall()

        existing_by_name = {row.name: row for row in existing}
        custom_rows = [row for row in existing if row.name not in DEFAULT_COLUMN_NAMES]

        # Ensure every default column exists exactly once, locked, and pinned
        # to its canonical position — repairs boards where a default column
        # was previously deleted via the (formerly unprotected) delete endpoint.
        for index, default_name in enumerate(DEFAULT_COLUMN_NAMES):
            if default_name in existing_by_name:
                row = existing_by_name[default_name]
                bind.execute(
                    columns_table.update()
                    .where(columns_table.c.id == row.id)
                    .values(position=index, is_locked=True)
                )
            else:
                bind.execute(
                    columns_table.insert().values(
                        board_id=board_id,
                        name=default_name,
                        position=index,
                        is_locked=True,
                        created_at=sa.func.now(),
                    )
                )

        # Re-sequence custom columns after the fixed default slots, preserving order
        for offset, row in enumerate(custom_rows):
            bind.execute(
                columns_table.update()
                .where(columns_table.c.id == row.id)
                .values(position=len(DEFAULT_COLUMN_NAMES) + offset, is_locked=False)
            )


def downgrade() -> None:
    op.drop_column("columns", "is_locked")
