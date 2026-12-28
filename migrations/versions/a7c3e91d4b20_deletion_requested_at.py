"""users.deletion_requested_at: eliminación de cuenta con 30 días para recuperarla

Revision ID: a7c3e91d4b20
Revises: 63fc648d8ba2
Create Date: 2026-12-28 10:00:00.000000

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = 'a7c3e91d4b20'
down_revision = '63fc648d8ba2'
branch_labels = None
depends_on = None


def upgrade():
    with op.batch_alter_table('users', schema=None) as batch_op:
        batch_op.add_column(sa.Column('deletion_requested_at', sa.DateTime(), nullable=True))


def downgrade():
    with op.batch_alter_table('users', schema=None) as batch_op:
        batch_op.drop_column('deletion_requested_at')
