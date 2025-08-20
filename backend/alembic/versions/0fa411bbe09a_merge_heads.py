"""merge heads

Revision ID: 0fa411bbe09a
Revises: 584380d0278b, 8f1b2c3d4e56
Create Date: 2025-08-18 10:15:00.000000

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = '0fa411bbe09a'
down_revision = ('584380d0278b', '8f1b2c3d4e56')
branch_labels = None
depends_on = None


def upgrade() -> None:
	# Merge point, no operations needed
	pass


def downgrade() -> None:
	# Cannot unmerge
	pass
