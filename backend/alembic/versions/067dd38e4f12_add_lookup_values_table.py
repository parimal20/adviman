"""Add lookup_values table for dropdown options

Revision ID: 067dd38e4f12
Revises: 056cc26d9d95
Create Date: 2025-08-08 16:00:00.000000

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = '067dd38e4f12'
down_revision = '056cc26d9d95'
branch_labels = None
depends_on = None


def upgrade():
    # Create lookup_values table
    op.create_table('lookup_values',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('category', sa.String(50), nullable=False),
        sa.Column('value', sa.String(100), nullable=False),
        sa.Column('display_name', sa.String(100), nullable=True),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('sort_order', sa.Integer(), default=0, nullable=True),
        sa.Column('is_active', sa.Boolean(), default=True, nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=True),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=True),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_lookup_values_category', 'lookup_values', ['category'])
    op.create_index('ix_lookup_values_category_value', 'lookup_values', ['category', 'value'], unique=True)
    
    # Insert Industry options
    op.execute("""
        INSERT INTO lookup_values (category, value, sort_order) VALUES
        ('industry', 'Renewable Energy', 1),
        ('industry', 'Electrical Power & Utilities', 2),
        ('industry', 'Water Stations / Water Scada', 3),
        ('industry', 'Process Industries', 4),
        ('industry', 'Marine & Offshore', 5),
        ('industry', 'Data Centres', 6),
        ('industry', 'Small & Medium Industries', 7),
        ('industry', 'Mining & Metals', 8),
        ('industry', 'Agriculture', 9)
    """)
    
    # Insert Vertical options
    op.execute("""
        INSERT INTO lookup_values (category, value, sort_order) VALUES
        ('vertical', 'BESS', 1),
        ('vertical', 'SOLAR', 2),
        ('vertical', 'WIND', 3),
        ('vertical', 'GH2', 4),
        ('vertical', 'SAS', 5),
        ('vertical', 'EMS', 6),
        ('vertical', 'WATER SCADA', 7),
        ('vertical', 'DCS', 8)
    """)
    
    # Insert other common dropdown options
    op.execute("""
        INSERT INTO lookup_values (category, value, sort_order) VALUES
        ('stage', 'Lead', 1),
        ('stage', 'Qualified', 2),
        ('stage', 'Proposal', 3),
        ('stage', 'Negotiation', 4),
        ('stage', 'Negotiation Completed', 5),
        ('stage', 'Won', 6),
        ('stage', 'Lost', 7),
        
        ('priority', 'High', 1),
        ('priority', 'Medium', 2),
        ('priority', 'Low', 3),
        
        ('source', 'Website', 1),
        ('source', 'Referral', 2),
        ('source', 'Cold Call', 3),
        ('source', 'LinkedIn', 4),
        ('source', 'Trade Show', 5),
        ('source', 'Advertisement', 6),
        ('source', 'Other', 7)
    """)


def downgrade():
    op.drop_index('ix_lookup_values_category_value', table_name='lookup_values')
    op.drop_index('ix_lookup_values_category', table_name='lookup_values')
    op.drop_table('lookup_values')
