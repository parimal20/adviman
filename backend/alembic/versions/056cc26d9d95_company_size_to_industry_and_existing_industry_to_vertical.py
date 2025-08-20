"""company_size to industry, and existing industry to vertical field

Revision ID: 056cc26d9d95
Revises: 4bbcd5eaa0c3
Create Date: 2025-08-08 15:30:00.000000

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = '056cc26d9d95'
down_revision = '4bbcd5eaa0c3'
branch_labels = None
depends_on = None


def upgrade():
    # Check if opportunities table exists
    connection = op.get_bind()
    result = connection.execute(sa.text("SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_name='opportunities');"))
    table_exists = result.scalar()
    
    if table_exists:
        # Step 1: Rename existing 'industry' column to 'vertical'
        op.execute("ALTER TABLE opportunities RENAME COLUMN industry TO vertical;")
        
        # Step 2: Rename 'company_size' column to 'industry'
        op.execute("ALTER TABLE opportunities RENAME COLUMN company_size TO industry;")
    else:
        # Create the entire sales schema if it doesn't exist
        op.create_table('opportunities',
            sa.Column('id', sa.Integer(), nullable=False),
            sa.Column('opportunity_id', sa.String(), nullable=False),
            sa.Column('client_name', sa.String(), nullable=False),
            sa.Column('contact_person', sa.String(), nullable=False),
            sa.Column('email', sa.String(), nullable=False),
            sa.Column('phone', sa.String(), nullable=True),
            sa.Column('industry', sa.String(), nullable=True),
            sa.Column('vertical', sa.String(), nullable=True),
            sa.Column('project_title', sa.String(), nullable=False),
            sa.Column('description', sa.Text(), nullable=True),
            sa.Column('estimated_value', sa.Float(), nullable=False),
            sa.Column('estimated_hours', sa.Float(), nullable=True),
            sa.Column('probability', sa.Integer(), nullable=True),
            sa.Column('stage', sa.String(), nullable=True),
            sa.Column('source', sa.String(), nullable=True),
            sa.Column('sales_owner', sa.String(), nullable=False),
            sa.Column('expected_close_date', sa.Date(), nullable=True),
            sa.Column('actual_close_date', sa.Date(), nullable=True),
            sa.Column('reason_lost', sa.Text(), nullable=True),
            sa.Column('competitor', sa.String(), nullable=True),
            sa.Column('next_follow_up', sa.DateTime(), nullable=True),
            sa.Column('priority', sa.String(), nullable=True),
            sa.Column('region', sa.String(), nullable=True),
            sa.Column('po_number', sa.String(), nullable=True),
            sa.Column('po_date', sa.Date(), nullable=True),
            sa.Column('po_value', sa.Float(), nullable=True),
            sa.Column('po_received_date', sa.Date(), nullable=True),
            sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=True),
            sa.Column('updated_at', sa.DateTime(timezone=True), nullable=True),
            sa.PrimaryKeyConstraint('id'),
            sa.UniqueConstraint('opportunity_id')
        )
        op.create_index(op.f('ix_opportunities_id'), 'opportunities', ['id'], unique=False)

        # Create other sales tables
        op.create_table('sales_activities',
            sa.Column('id', sa.Integer(), nullable=False),
            sa.Column('opportunity_id', sa.Integer(), nullable=False),
            sa.Column('activity_type', sa.String(), nullable=False),
            sa.Column('subject', sa.String(), nullable=False),
            sa.Column('description', sa.Text(), nullable=True),
            sa.Column('activity_date', sa.DateTime(), nullable=False),
            sa.Column('duration_minutes', sa.Integer(), nullable=True),
            sa.Column('outcome', sa.String(), nullable=True),
            sa.Column('next_action', sa.Text(), nullable=True),
            sa.Column('next_action_date', sa.DateTime(), nullable=True),
            sa.Column('sales_person', sa.String(), nullable=False),
            sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=True),
            sa.ForeignKeyConstraint(['opportunity_id'], ['opportunities.id'], ),
            sa.PrimaryKeyConstraint('id')
        )
        op.create_index(op.f('ix_sales_activities_id'), 'sales_activities', ['id'], unique=False)

        op.create_table('proposals',
            sa.Column('id', sa.Integer(), nullable=False),
            sa.Column('proposal_id', sa.String(), nullable=False),
            sa.Column('opportunity_id', sa.Integer(), nullable=False),
            sa.Column('proposal_title', sa.String(), nullable=False),
            sa.Column('proposal_value', sa.Float(), nullable=False),
            sa.Column('proposed_hours', sa.Float(), nullable=True),
            sa.Column('proposed_timeline_weeks', sa.Integer(), nullable=True),
            sa.Column('proposal_status', sa.String(), nullable=True),
            sa.Column('sent_date', sa.Date(), nullable=True),
            sa.Column('response_deadline', sa.Date(), nullable=True),
            sa.Column('actual_response_date', sa.Date(), nullable=True),
            sa.Column('proposal_file_path', sa.String(), nullable=True),
            sa.Column('document_number', sa.String(), nullable=True),
            sa.Column('document_version', sa.String(), nullable=True),
            sa.Column('submission_date', sa.Date(), nullable=True),
            sa.Column('terms_conditions', sa.Text(), nullable=True),
            sa.Column('payment_terms', sa.String(), nullable=True),
            sa.Column('validity_days', sa.Integer(), nullable=True),
            sa.Column('revision_count', sa.Integer(), nullable=True),
            sa.Column('created_by', sa.String(), nullable=False),
            sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=True),
            sa.Column('updated_at', sa.DateTime(timezone=True), nullable=True),
            sa.ForeignKeyConstraint(['opportunity_id'], ['opportunities.id'], ),
            sa.PrimaryKeyConstraint('id'),
            sa.UniqueConstraint('proposal_id')
        )
        op.create_index(op.f('ix_proposals_id'), 'proposals', ['id'], unique=False)

        op.create_table('conversion_logs',
            sa.Column('id', sa.Integer(), nullable=False),
            sa.Column('opportunity_id', sa.Integer(), nullable=False),
            sa.Column('project_id', sa.String(), nullable=True),
            sa.Column('conversion_date', sa.DateTime(), server_default=sa.text('now()'), nullable=True),
            sa.Column('converted_by', sa.String(), nullable=False),
            sa.Column('conversion_type', sa.String(), nullable=True),
            sa.Column('original_value', sa.Float(), nullable=True),
            sa.Column('final_project_value', sa.Float(), nullable=True),
            sa.Column('variance_amount', sa.Float(), nullable=True),
            sa.Column('variance_percentage', sa.Float(), nullable=True),
            sa.Column('notes', sa.Text(), nullable=True),
            sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=True),
            sa.ForeignKeyConstraint(['opportunity_id'], ['opportunities.id'], ),
            sa.PrimaryKeyConstraint('id')
        )
        op.create_index(op.f('ix_conversion_logs_id'), 'conversion_logs', ['id'], unique=False)

        op.create_table('sales_targets',
            sa.Column('id', sa.Integer(), nullable=False),
            sa.Column('sales_person', sa.String(), nullable=False),
            sa.Column('target_period', sa.String(), nullable=False),
            sa.Column('revenue_target', sa.Float(), nullable=False),
            sa.Column('deals_target', sa.Integer(), nullable=True),
            sa.Column('activities_target', sa.Integer(), nullable=True),
            sa.Column('conversion_rate_target', sa.Float(), nullable=True),
            sa.Column('actual_revenue', sa.Float(), nullable=True),
            sa.Column('actual_deals', sa.Integer(), nullable=True),
            sa.Column('actual_activities', sa.Integer(), nullable=True),
            sa.Column('actual_conversion_rate', sa.Float(), nullable=True),
            sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=True),
            sa.Column('updated_at', sa.DateTime(timezone=True), nullable=True),
            sa.PrimaryKeyConstraint('id')
        )
        op.create_index(op.f('ix_sales_targets_id'), 'sales_targets', ['id'], unique=False)

        op.create_table('lead_sources',
            sa.Column('id', sa.Integer(), nullable=False),
            sa.Column('source_name', sa.String(), nullable=False),
            sa.Column('source_type', sa.String(), nullable=False),
            sa.Column('cost_per_lead', sa.Float(), nullable=True),
            sa.Column('conversion_rate', sa.Float(), nullable=True),
            sa.Column('total_leads', sa.Integer(), nullable=True),
            sa.Column('total_conversions', sa.Integer(), nullable=True),
            sa.Column('total_revenue', sa.Float(), nullable=True),
            sa.Column('is_active', sa.Boolean(), nullable=True),
            sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=True),
            sa.Column('updated_at', sa.DateTime(timezone=True), nullable=True),
            sa.PrimaryKeyConstraint('id'),
            sa.UniqueConstraint('source_name')
        )
        op.create_index(op.f('ix_lead_sources_id'), 'lead_sources', ['id'], unique=False)


def downgrade():
    # Reverse the column renames
    connection = op.get_bind()
    result = connection.execute(sa.text("SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_name='opportunities');"))
    table_exists = result.scalar()
    
    if table_exists:
        # Step 1: Rename 'industry' back to 'company_size'
        op.execute("ALTER TABLE opportunities RENAME COLUMN industry TO company_size;")
        
        # Step 2: Rename 'vertical' back to 'industry'
        op.execute("ALTER TABLE opportunities RENAME COLUMN vertical TO industry;")
    else:
        # Drop all sales tables if they exist
        op.drop_index(op.f('ix_lead_sources_id'), table_name='lead_sources')
        op.drop_table('lead_sources')
        op.drop_index(op.f('ix_sales_targets_id'), table_name='sales_targets')
        op.drop_table('sales_targets')
        op.drop_index(op.f('ix_conversion_logs_id'), table_name='conversion_logs')
        op.drop_table('conversion_logs')
        op.drop_index(op.f('ix_proposals_id'), table_name='proposals')
        op.drop_table('proposals')
        op.drop_index(op.f('ix_sales_activities_id'), table_name='sales_activities')
        op.drop_table('sales_activities')
        op.drop_index(op.f('ix_opportunities_id'), table_name='opportunities')
        op.drop_table('opportunities')
