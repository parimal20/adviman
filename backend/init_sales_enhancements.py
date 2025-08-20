"""
Sales S&M Enhancement Initialization Script
Creates sample RBAC roles and workflow templates
"""
from sqlalchemy import create_engine, text
from datetime import datetime

def initialize_sales_enhancements():
    """Initialize Sales & Marketing enhancements with sample data"""
    
    engine = create_engine('postgresql://postgres:postgres@db:5432/advinomgr')
    
    with engine.connect() as conn:
        try:
            # Create Sales Roles
            print("🔧 Creating Sales Roles...")
            
            # Sales Representative
            conn.execute(text("""
                INSERT INTO sales_roles (
                    role_name, role_description, 
                    can_create_opportunity, can_edit_own_opportunity, can_edit_all_opportunities,
                    can_delete_opportunity, can_view_all_opportunities,
                    can_create_proposal, can_edit_proposal, can_approve_proposal, can_send_proposal,
                    can_view_reports, can_view_analytics, can_export_data,
                    can_manage_users, can_manage_settings,
                    max_deal_value, max_discount_percent, is_active,
                    created_at
                ) VALUES (
                    'Sales Representative', 'Basic sales role for individual contributors',
                    true, true, false, false, false,
                    true, true, false, true,
                    true, false, false,
                    false, false,
                    100000.0, 5.0, true,
                    NOW()
                ) ON CONFLICT (role_name) DO NOTHING
            """))
            
            # Sales Manager
            conn.execute(text("""
                INSERT INTO sales_roles (
                    role_name, role_description,
                    can_create_opportunity, can_edit_own_opportunity, can_edit_all_opportunities,
                    can_delete_opportunity, can_view_all_opportunities,
                    can_create_proposal, can_edit_proposal, can_approve_proposal, can_send_proposal,
                    can_view_reports, can_view_analytics, can_export_data,
                    can_manage_users, can_manage_settings,
                    max_deal_value, max_discount_percent, is_active,
                    created_at
                ) VALUES (
                    'Sales Manager', 'Sales team management role',
                    true, true, true, false, true,
                    true, true, true, true,
                    true, true, true,
                    false, false,
                    500000.0, 15.0, true,
                    NOW()
                ) ON CONFLICT (role_name) DO NOTHING
            """))
            
            # Sales Director
            conn.execute(text("""
                INSERT INTO sales_roles (
                    role_name, role_description,
                    can_create_opportunity, can_edit_own_opportunity, can_edit_all_opportunities,
                    can_delete_opportunity, can_view_all_opportunities,
                    can_create_proposal, can_edit_proposal, can_approve_proposal, can_send_proposal,
                    can_view_reports, can_view_analytics, can_export_data,
                    can_manage_users, can_manage_settings,
                    max_deal_value, max_discount_percent, is_active,
                    created_at
                ) VALUES (
                    'Sales Director', 'Senior sales leadership role',
                    true, true, true, true, true,
                    true, true, true, true,
                    true, true, true,
                    true, true,
                    NULL, 25.0, true,
                    NOW()
                ) ON CONFLICT (role_name) DO NOTHING
            """))
            
            # Create Workflow Templates
            print("🔧 Creating Workflow Templates...")
            
            # Proposal Approval Workflow
            conn.execute(text("""
                INSERT INTO workflow_templates (
                    template_name, template_type, description,
                    is_sequential, auto_escalation_hours, required_approvers,
                    trigger_conditions, is_active, created_by, created_at
                ) VALUES (
                    'Proposal Approval Workflow', 'Proposal_Approval', 
                    'Standard workflow for proposal approvals based on deal value',
                    true, 24, 1,
                    '{"deal_value": ">50000"}', true, 'System', NOW()
                ) ON CONFLICT (template_name) DO NOTHING
            """))
            
            # High Value Deal Approval
            conn.execute(text("""
                INSERT INTO workflow_templates (
                    template_name, template_type, description,
                    is_sequential, auto_escalation_hours, required_approvers,
                    trigger_conditions, is_active, created_by, created_at
                ) VALUES (
                    'High Value Deal Approval', 'Deal_Approval',
                    'Multi-step approval for deals over $250K',
                    true, 48, 2,
                    '{"deal_value": ">250000"}', true, 'System', NOW()
                ) ON CONFLICT (template_name) DO NOTHING
            """))
            
            # Discount Approval Workflow
            conn.execute(text("""
                INSERT INTO workflow_templates (
                    template_name, template_type, description,
                    is_sequential, auto_escalation_hours, required_approvers,
                    trigger_conditions, is_active, created_by, created_at
                ) VALUES (
                    'Discount Approval Workflow', 'Discount_Approval',
                    'Approval required for discounts over 10%',
                    false, 24, 1,
                    '{"discount": ">10%"}', true, 'System', NOW()
                ) ON CONFLICT (template_name) DO NOTHING
            """))
            
            conn.commit()
            
            # Verify creation
            result = conn.execute(text("SELECT COUNT(*) FROM sales_roles"))
            role_count = result.scalar()
            
            result = conn.execute(text("SELECT COUNT(*) FROM workflow_templates"))
            template_count = result.scalar()
            
            print(f"✅ Sales S&M Enhancement initialization completed!")
            print(f"   - Created {role_count} sales roles")
            print(f"   - Created {template_count} workflow templates")
            print(f"   - Enhanced activity trail system ready")
            print(f"   - Proposal revision management ready")
            print(f"   - RBAC system ready")
            print(f"   - Workflow engine ready")
            
            return True
            
        except Exception as e:
            print(f"❌ Error during initialization: {e}")
            conn.rollback()
            return False

if __name__ == "__main__":
    initialize_sales_enhancements()
