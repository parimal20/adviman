"""add_solution_field_to_opportunities

Revision ID: 456ba4aa3d4f
Revises: 067dd38e4f12
Create Date: 2025-08-08 12:00:00.000000

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = '456ba4aa3d4f'
down_revision = '067dd38e4f12'
branch_labels = None
depends_on = None


def upgrade():
    # Add solution column to opportunities table
    op.add_column('opportunities', sa.Column('solution', sa.String(), nullable=True))


def downgrade():
    # Remove solution column from opportunities table
    op.drop_column('opportunities', 'solution')
