"""add manager_id and app_access to users

Revision ID: 8f1b2c3d4e56
Revises: 5e8f9a10b234
Create Date: 2025-08-18 10:00:00.000000

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = '8f1b2c3d4e56'
down_revision = '5e8f9a10b234'
branch_labels = None
depends_on = None


def upgrade() -> None:
    with op.batch_alter_table('users') as batch_op:
        batch_op.add_column(sa.Column('manager_id', sa.Integer(), nullable=True))
        batch_op.add_column(sa.Column('app_access', sa.String(), nullable=True))
        batch_op.create_foreign_key('fk_users_manager', 'users', ['manager_id'], ['id'])


def downgrade() -> None:
    with op.batch_alter_table('users') as batch_op:
        batch_op.drop_constraint('fk_users_manager', type_='foreignkey')
        batch_op.drop_column('app_access')
        batch_op.drop_column('manager_id')
