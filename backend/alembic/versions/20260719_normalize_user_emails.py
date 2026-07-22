"""Normalize existing user emails to trimmed lowercase

Revision ID: 20260719_001
Revises: 20260718_001
Create Date: 2026-07-19 00:00:00.000000
"""

from alembic import op
import sqlalchemy as sa
from sqlalchemy import table, column as sa_column


revision = "20260719_001"
down_revision = "20260718_001"
branch_labels = None
depends_on = None


def upgrade() -> None:
    bind = op.get_bind()
    users_table = table("users", sa_column("id", sa.Integer), sa_column("email", sa.String))

    rows = bind.execute(sa.select(users_table.c.id, users_table.c.email)).fetchall()
    for row in rows:
        normalized = row.email.strip().lower()
        if normalized != row.email:
            bind.execute(
                users_table.update().where(users_table.c.id == row.id).values(email=normalized)
            )


def downgrade() -> None:
    # Original casing/whitespace is not recoverable; this migration is one-directional.
    pass
