"""Sales S&M enhancements

Revision ID: 5e8f9a10b234
Revises: 456ba4aa3d4f
Create Date: 2025-08-10 12:00:00.000000

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision = '5e8f9a10b234'
down_revision = '456ba4aa3d4f'
branch_labels = None
depends_on = None


def upgrade():
    # Add new columns to sales_activities table
    op.add_column('sales_activities', sa.Column('priority', sa.String(), nullable=True))
    op.add_column('sales_activities', sa.Column('location', sa.String(), nullable=True))
    op.add_column('sales_activities', sa.Column('attendees', sa.Text(), nullable=True))
    op.add_column('sales_activities', sa.Column('activity_score', sa.Integer(), nullable=True))
    op.add_column('sales_activities', sa.Column('follow_up_required', sa.Boolean(), nullable=True))
    op.add_column('sales_activities', sa.Column('internal_notes', sa.Text(), nullable=True))
    op.add_column('sales_activities', sa.Column('client_feedback', sa.Text(), nullable=True))
    op.add_column('sales_activities', sa.Column('activity_tags', sa.Text(), nullable=True))
    op.add_column('sales_activities', sa.Column('attachment_count', sa.Integer(), nullable=True))
    op.add_column('sales_activities', sa.Column('attachment_paths', sa.Text(), nullable=True))
    op.add_column('sales_activities', sa.Column('response_time_hours', sa.Float(), nullable=True))
    op.add_column('sales_activities', sa.Column('completion_status', sa.String(), nullable=True))
    op.add_column('sales_activities', sa.Column('updated_at', sa.DateTime(timezone=True), nullable=True))
    
    # Set default values
    op.execute("UPDATE sales_activities SET priority = 'Medium' WHERE priority IS NULL")
    op.execute("UPDATE sales_activities SET follow_up_required = false WHERE follow_up_required IS NULL")
    op.execute("UPDATE sales_activities SET attachment_count = 0 WHERE attachment_count IS NULL")
    op.execute("UPDATE sales_activities SET completion_status = 'Completed' WHERE completion_status IS NULL")

    # Create activity_remarks table
    op.create_table('activity_remarks',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('activity_id', sa.Integer(), nullable=False),
        sa.Column('remark_text', sa.Text(), nullable=False),
        sa.Column('remark_type', sa.String(), nullable=True),
        sa.Column('is_private', sa.Boolean(), nullable=True),
        sa.Column('mentioned_users', sa.Text(), nullable=True),
        sa.Column('created_by', sa.String(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=True),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=True),
        sa.ForeignKeyConstraint(['activity_id'], ['sales_activities.id'], ),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_activity_remarks_id'), 'activity_remarks', ['id'], unique=False)
    
    # Set default values for activity_remarks
    op.execute("ALTER TABLE activity_remarks ALTER COLUMN remark_type SET DEFAULT 'General'")
    op.execute("ALTER TABLE activity_remarks ALTER COLUMN is_private SET DEFAULT false")

    # Add new columns to proposals table for revision management
    op.add_column('proposals', sa.Column('parent_proposal_id', sa.Integer(), nullable=True))
    op.add_column('proposals', sa.Column('is_current_version', sa.Boolean(), nullable=True))
    op.add_column('proposals', sa.Column('revision_reason', sa.Text(), nullable=True))
    op.add_column('proposals', sa.Column('revision_summary', sa.Text(), nullable=True))
    op.add_column('proposals', sa.Column('approved_by', sa.String(), nullable=True))
    op.add_column('proposals', sa.Column('approved_at', sa.DateTime(), nullable=True))
    op.add_column('proposals', sa.Column('client_viewed_at', sa.DateTime(), nullable=True))
    op.add_column('proposals', sa.Column('client_view_count', sa.Integer(), nullable=True))
    op.add_column('proposals', sa.Column('client_feedback', sa.Text(), nullable=True))
    op.add_column('proposals', sa.Column('internal_notes', sa.Text(), nullable=True))
    op.add_column('proposals', sa.Column('competitor_proposals', sa.Text(), nullable=True))
    op.add_column('proposals', sa.Column('win_probability', sa.Float(), nullable=True))
    op.add_column('proposals', sa.Column('risk_factors', sa.Text(), nullable=True))
    
    # Set default values for proposals
    op.execute("UPDATE proposals SET is_current_version = true WHERE is_current_version IS NULL")
    op.execute("UPDATE proposals SET client_view_count = 0 WHERE client_view_count IS NULL")
    
    # Add foreign key constraint for parent_proposal_id
    op.create_foreign_key(None, 'proposals', 'proposals', ['parent_proposal_id'], ['id'])

    # Create sales_roles table
    op.create_table('sales_roles',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('role_name', sa.String(), nullable=False),
        sa.Column('role_description', sa.Text(), nullable=True),
        sa.Column('can_create_opportunity', sa.Boolean(), nullable=True),
        sa.Column('can_edit_own_opportunity', sa.Boolean(), nullable=True),
        sa.Column('can_edit_all_opportunities', sa.Boolean(), nullable=True),
        sa.Column('can_delete_opportunity', sa.Boolean(), nullable=True),
        sa.Column('can_view_all_opportunities', sa.Boolean(), nullable=True),
        sa.Column('can_create_proposal', sa.Boolean(), nullable=True),
        sa.Column('can_edit_proposal', sa.Boolean(), nullable=True),
        sa.Column('can_approve_proposal', sa.Boolean(), nullable=True),
        sa.Column('can_send_proposal', sa.Boolean(), nullable=True),
        sa.Column('can_view_reports', sa.Boolean(), nullable=True),
        sa.Column('can_view_analytics', sa.Boolean(), nullable=True),
        sa.Column('can_export_data', sa.Boolean(), nullable=True),
        sa.Column('can_manage_users', sa.Boolean(), nullable=True),
        sa.Column('can_manage_settings', sa.Boolean(), nullable=True),
        sa.Column('max_deal_value', sa.Float(), nullable=True),
        sa.Column('max_discount_percent', sa.Float(), nullable=True),
        sa.Column('is_active', sa.Boolean(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=True),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=True),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('role_name')
    )
    op.create_index(op.f('ix_sales_roles_id'), 'sales_roles', ['id'], unique=False)
    
    # Set default values for sales_roles
    op.execute("ALTER TABLE sales_roles ALTER COLUMN can_create_opportunity SET DEFAULT true")
    op.execute("ALTER TABLE sales_roles ALTER COLUMN can_edit_own_opportunity SET DEFAULT true")
    op.execute("ALTER TABLE sales_roles ALTER COLUMN can_edit_all_opportunities SET DEFAULT false")
    op.execute("ALTER TABLE sales_roles ALTER COLUMN can_delete_opportunity SET DEFAULT false")
    op.execute("ALTER TABLE sales_roles ALTER COLUMN can_view_all_opportunities SET DEFAULT false")
    op.execute("ALTER TABLE sales_roles ALTER COLUMN can_create_proposal SET DEFAULT true")
    op.execute("ALTER TABLE sales_roles ALTER COLUMN can_edit_proposal SET DEFAULT true")
    op.execute("ALTER TABLE sales_roles ALTER COLUMN can_approve_proposal SET DEFAULT false")
    op.execute("ALTER TABLE sales_roles ALTER COLUMN can_send_proposal SET DEFAULT true")
    op.execute("ALTER TABLE sales_roles ALTER COLUMN can_view_reports SET DEFAULT true")
    op.execute("ALTER TABLE sales_roles ALTER COLUMN can_view_analytics SET DEFAULT false")
    op.execute("ALTER TABLE sales_roles ALTER COLUMN can_export_data SET DEFAULT false")
    op.execute("ALTER TABLE sales_roles ALTER COLUMN can_manage_users SET DEFAULT false")
    op.execute("ALTER TABLE sales_roles ALTER COLUMN can_manage_settings SET DEFAULT false")
    op.execute("ALTER TABLE sales_roles ALTER COLUMN is_active SET DEFAULT true")

    # Create sales_users table
    op.create_table('sales_users',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('username', sa.String(), nullable=False),
        sa.Column('email', sa.String(), nullable=False),
        sa.Column('full_name', sa.String(), nullable=False),
        sa.Column('role_id', sa.Integer(), nullable=False),
        sa.Column('employee_id', sa.String(), nullable=True),
        sa.Column('department', sa.String(), nullable=True),
        sa.Column('territory', sa.String(), nullable=True),
        sa.Column('phone', sa.String(), nullable=True),
        sa.Column('is_active', sa.Boolean(), nullable=True),
        sa.Column('last_login', sa.DateTime(), nullable=True),
        sa.Column('password_hash', sa.String(), nullable=True),
        sa.Column('revenue_target', sa.Float(), nullable=True),
        sa.Column('current_revenue', sa.Float(), nullable=True),
        sa.Column('deals_closed', sa.Integer(), nullable=True),
        sa.Column('conversion_rate', sa.Float(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=True),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=True),
        sa.ForeignKeyConstraint(['role_id'], ['sales_roles.id'], ),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('email'),
        sa.UniqueConstraint('username')
    )
    op.create_index(op.f('ix_sales_users_id'), 'sales_users', ['id'], unique=False)
    
    # Set default values for sales_users
    op.execute("ALTER TABLE sales_users ALTER COLUMN department SET DEFAULT 'Sales'")
    op.execute("ALTER TABLE sales_users ALTER COLUMN is_active SET DEFAULT true")
    op.execute("ALTER TABLE sales_users ALTER COLUMN current_revenue SET DEFAULT 0.0")
    op.execute("ALTER TABLE sales_users ALTER COLUMN deals_closed SET DEFAULT 0")
    op.execute("ALTER TABLE sales_users ALTER COLUMN conversion_rate SET DEFAULT 0.0")


def downgrade():
    # Drop new tables
    op.drop_index(op.f('ix_sales_users_id'), table_name='sales_users')
    op.drop_table('sales_users')
    op.drop_index(op.f('ix_sales_roles_id'), table_name='sales_roles')
    op.drop_table('sales_roles')
    op.drop_index(op.f('ix_activity_remarks_id'), table_name='activity_remarks')
    op.drop_table('activity_remarks')
    
    # Remove columns from proposals table
    op.drop_column('proposals', 'risk_factors')
    op.drop_column('proposals', 'win_probability')
    op.drop_column('proposals', 'competitor_proposals')
    op.drop_column('proposals', 'internal_notes')
    op.drop_column('proposals', 'client_feedback')
    op.drop_column('proposals', 'client_view_count')
    op.drop_column('proposals', 'client_viewed_at')
    op.drop_column('proposals', 'approved_at')
    op.drop_column('proposals', 'approved_by')
    op.drop_column('proposals', 'revision_summary')
    op.drop_column('proposals', 'revision_reason')
    op.drop_column('proposals', 'is_current_version')
    op.drop_column('proposals', 'parent_proposal_id')
    
    # Remove columns from sales_activities table
    op.drop_column('sales_activities', 'updated_at')
    op.drop_column('sales_activities', 'completion_status')
    op.drop_column('sales_activities', 'response_time_hours')
    op.drop_column('sales_activities', 'attachment_paths')
    op.drop_column('sales_activities', 'attachment_count')
    op.drop_column('sales_activities', 'activity_tags')
    op.drop_column('sales_activities', 'client_feedback')
    op.drop_column('sales_activities', 'internal_notes')
    op.drop_column('sales_activities', 'follow_up_required')
    op.drop_column('sales_activities', 'activity_score')
    op.drop_column('sales_activities', 'attendees')
    op.drop_column('sales_activities', 'location')
    op.drop_column('sales_activities', 'priority')
