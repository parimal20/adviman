#!/usr/bin/env python3
"""
Sample data seeding script for S&M enhanced features
Creates sample data for Activity Trail, Proposals, User Roles, and Workflows
"""

import sys
import os
from datetime import datetime, timedelta
from decimal import Decimal

# Add the app directory to Python path
sys.path.append('/code')

from app.core.database import SessionLocal
from app.sales.models import (
    SalesActivity, Proposal, SalesRole, SalesUser, 
    WorkflowTemplate, WorkflowInstance, WorkflowStep, Opportunity
)

def create_sample_data():
    db = SessionLocal()
    try:
        print("Starting sample data creation...")
        
        # Get existing opportunities to link activities and proposals
        opportunities = db.query(Opportunity).limit(3).all()
        if not opportunities:
            print("No opportunities found. Please create some opportunities first.")
            return
        
        # 1. Create Sample Roles
        print("Creating sample roles...")
        roles_data = [
            {
                'role_name': 'Sales Manager',
                'role_description': 'Manages sales team and major deals',
                'can_edit_all_opportunities': True,
                'can_view_all_opportunities': True,
                'can_approve_proposal': True,
                'can_view_analytics': True
            },
            {
                'role_name': 'Sales Representative',
                'role_description': 'Handles customer relationships and sales',
                'can_edit_own_opportunity': True,
                'can_create_proposal': True,
                'can_send_proposal': True
            },
            {
                'role_name': 'Sales Director',
                'role_description': 'Senior leadership for sales strategy',
                'can_edit_all_opportunities': True,
                'can_view_all_opportunities': True,
                'can_approve_proposal': True,
                'can_view_analytics': True,
                'can_export_data': True,
                'can_manage_users': True
            }
        ]
        
        created_roles = []
        for role_data in roles_data:
            existing_role = db.query(SalesRole).filter(SalesRole.role_name == role_data['role_name']).first()
            if not existing_role:
                role = SalesRole(**role_data, is_active=True)
                db.add(role)
                created_roles.append(role)
        
        db.flush()  # Flush to get IDs
        print(f"Created {len(created_roles)} roles")
        
        # 2. Create Sample Users
        print("Creating sample users...")
        users_data = [
            {
                'username': 'john.smith',
                'full_name': 'John Smith',
                'email': 'john.smith@company.com',
                'role_name': 'Sales Manager',
                'employee_id': 'EMP001',
                'territory': 'North'
            },
            {
                'username': 'sarah.wilson',
                'full_name': 'Sarah Wilson',
                'email': 'sarah.wilson@company.com',
                'role_name': 'Sales Representative',
                'employee_id': 'EMP002',
                'territory': 'South'
            },
            {
                'username': 'mike.johnson',
                'full_name': 'Mike Johnson',
                'email': 'mike.johnson@company.com',
                'role_name': 'Sales Director',
                'employee_id': 'EMP003',
                'territory': 'All'
            }
        ]
        
        created_users = []
        for user_data in users_data:
            existing_user = db.query(SalesUser).filter(SalesUser.email == user_data['email']).first()
            if not existing_user:
                role = db.query(SalesRole).filter(SalesRole.role_name == user_data['role_name']).first()
                if role:
                    user = SalesUser(
                        username=user_data['username'],
                        full_name=user_data['full_name'],
                        email=user_data['email'],
                        role_id=role.id,
                        employee_id=user_data['employee_id'],
                        territory=user_data['territory'],
                        is_active=True
                    )
                    db.add(user)
                    created_users.append(user)
        
        db.flush()  # Flush to get IDs
        print(f"Created {len(created_users)} users")
        
        # 3. Create Sample Activities
        print("Creating sample activities...")
        activities_data = [
            {
                'activity_type': 'Call',
                'subject': 'Initial discovery call with client',
                'description': 'Discussed budget requirements and timeline. Client interested in Q4 implementation.',
                'outcome': 'Positive',
                'duration_minutes': 45,
                'next_action': 'Send detailed proposal with technical specifications'
            },
            {
                'activity_type': 'Email',
                'subject': 'Proposal follow-up',
                'description': 'Clarified technical requirements and provided additional documentation.',
                'outcome': 'Neutral',
                'duration_minutes': 15,
                'next_action': 'Schedule technical demonstration'
            },
            {
                'activity_type': 'Meeting',
                'subject': 'Product demonstration session',
                'description': 'Demonstrated key features. Client impressed with automation capabilities.',
                'outcome': 'Positive',
                'duration_minutes': 90,
                'next_action': 'Prepare customized proposal'
            },
            {
                'activity_type': 'Call',
                'subject': 'Negotiation discussion',
                'description': 'Discussed pricing options and contract terms. Need to follow up on customization requirements.',
                'outcome': 'Neutral',
                'duration_minutes': 30,
                'next_action': 'Send revised pricing proposal'
            },
            {
                'activity_type': 'Meeting',
                'subject': 'Stakeholder alignment meeting',
                'description': 'Met with decision makers. Identified key concerns about integration.',
                'outcome': 'Neutral',
                'duration_minutes': 60,
                'next_action': 'Address integration concerns in next proposal'
            }
        ]
        
        created_activities = []
        for i, activity_data in enumerate(activities_data):
            opportunity = opportunities[i % len(opportunities)]
            user = created_users[i % len(created_users)] if created_users else None
            
            activity = SalesActivity(
                opportunity_id=opportunity.id,
                sales_person=user.username if user else 'system',
                activity_type=activity_data['activity_type'],
                subject=activity_data['subject'],
                description=activity_data['description'],
                outcome=activity_data['outcome'],
                duration_minutes=activity_data['duration_minutes'],
                next_action=activity_data['next_action'],
                activity_date=datetime.now() - timedelta(days=i * 2),
                next_action_date=datetime.now() + timedelta(days=3),
                priority='Medium',
                follow_up_required=True,
                completion_status='Completed',
                created_at=datetime.now(),
                updated_at=datetime.now()
            )
            db.add(activity)
            created_activities.append(activity)
        
        print(f"Created {len(created_activities)} activities")
        
        # 4. Create Sample Proposals
        print("Creating sample proposals...")
        proposals_data = [
            {
                'proposal_id': 'PROP-2025-001',
                'proposal_title': 'Enterprise Software Solution - v1.0',
                'proposal_value': 75000.0,
                'proposed_hours': 800.0,
                'proposed_timeline_weeks': 12,
                'proposal_status': 'Draft',
                'document_version': '1.0',
                'terms_conditions': 'Standard terms and conditions apply. Payment in 3 milestones.',
                'payment_terms': '30% advance, 40% on delivery, 30% on completion',
                'validity_days': 30
            },
            {
                'proposal_id': 'PROP-2025-002',
                'proposal_title': 'Enterprise Software Solution - v1.1',
                'proposal_value': 82000.0,
                'proposed_hours': 850.0,
                'proposed_timeline_weeks': 14,
                'proposal_status': 'Sent',
                'document_version': '1.1',
                'terms_conditions': 'Updated terms with additional security features included.',
                'payment_terms': '25% advance, 50% on delivery, 25% on completion',
                'validity_days': 45,
                'revision_count': 1,
                'revision_reason': 'Client requested additional security features'
            },
            {
                'proposal_id': 'PROP-2025-003',
                'proposal_title': 'Cloud Migration Package',
                'proposal_value': 120000.0,
                'proposed_hours': 1200.0,
                'proposed_timeline_weeks': 20,
                'proposal_status': 'Accepted',
                'document_version': '1.0',
                'terms_conditions': 'Complete cloud migration with 6 months support.',
                'payment_terms': '40% advance, 40% on migration, 20% on support completion',
                'validity_days': 60
            }
        ]
        
        created_proposals = []
        for i, proposal_data in enumerate(proposals_data):
            opportunity = opportunities[i % len(opportunities)]
            user = created_users[i % len(created_users)] if created_users else None
            
            proposal = Proposal(
                proposal_id=proposal_data['proposal_id'],
                opportunity_id=opportunity.id,
                proposal_title=proposal_data['proposal_title'],
                proposal_value=proposal_data['proposal_value'],
                proposed_hours=proposal_data['proposed_hours'],
                proposed_timeline_weeks=proposal_data['proposed_timeline_weeks'],
                proposal_status=proposal_data['proposal_status'],
                document_version=proposal_data['document_version'],
                terms_conditions=proposal_data['terms_conditions'],
                payment_terms=proposal_data['payment_terms'],
                validity_days=proposal_data['validity_days'],
                revision_count=proposal_data.get('revision_count', 0),
                revision_reason=proposal_data.get('revision_reason'),
                created_by=user.username if user else 'system',
                created_at=datetime.now() - timedelta(days=i * 3),
                updated_at=datetime.now()
            )
            if proposal_data['proposal_status'] == 'Sent':
                proposal.sent_date = (datetime.now() - timedelta(days=i * 2)).date()
                proposal.response_deadline = (datetime.now() + timedelta(days=30 - i * 2)).date()
            
            db.add(proposal)
            created_proposals.append(proposal)
        
        print(f"Created {len(created_proposals)} proposals")
        
        # 5. Create Sample Workflow Templates
        print("Creating sample workflow templates...")
        workflow_templates_data = [
            {
                'template_name': 'Deal Approval Process',
                'template_type': 'Deal_Approval',
                'description': 'Standard approval workflow for deals over $50K',
                'is_sequential': True,
                'auto_escalation_hours': 24,
                'required_approvers': 1,
                'trigger_conditions': '{"deal_value": ">50000"}',
                'steps': [
                    {'step_name': 'Sales Rep Review', 'step_order': 1, 'approver_role': 'Sales Representative'},
                    {'step_name': 'Manager Approval', 'step_order': 2, 'approver_role': 'Sales Manager'},
                    {'step_name': 'Director Sign-off', 'step_order': 3, 'approver_role': 'Sales Director'}
                ]
            },
            {
                'template_name': 'Proposal Review Workflow',
                'template_type': 'Proposal_Approval',
                'description': 'Review process for proposal content and pricing',
                'is_sequential': True,
                'auto_escalation_hours': 48,
                'required_approvers': 1,
                'trigger_conditions': '{"proposal_value": ">25000"}',
                'steps': [
                    {'step_name': 'Content Review', 'step_order': 1, 'approver_role': 'Sales Representative'},
                    {'step_name': 'Pricing Approval', 'step_order': 2, 'approver_role': 'Sales Manager'}
                ]
            }
        ]
        
        created_templates = []
        for template_data in workflow_templates_data:
            existing_template = db.query(WorkflowTemplate).filter(
                WorkflowTemplate.template_name == template_data['template_name']
            ).first()
            if not existing_template:
                # Create template
                steps_data = template_data.pop('steps')
                template = WorkflowTemplate(
                    **template_data,
                    created_by='system',
                    created_at=datetime.now()
                )
                db.add(template)
                db.flush()  # Get template ID
                
                # Create workflow steps
                for step_data in steps_data:
                    step = WorkflowStep(
                        template_id=template.id,
                        **step_data
                    )
                    db.add(step)
                
                created_templates.append(template)
        
        db.flush()  # Flush to get IDs
        print(f"Created {len(created_templates)} workflow templates")
        
        # 6. Create Sample Workflow Instances
        print("Creating sample workflow instances...")
        created_instances = []
        for i, opportunity in enumerate(opportunities[:2]):  # Create instances for first 2 opportunities
            if created_templates:
                template = created_templates[i % len(created_templates)]
                user = created_users[0] if created_users else None
                
                instance = WorkflowInstance(
                    template_id=template.id,
                    reference_type='Opportunity',
                    reference_id=opportunity.id,
                    current_step=1,
                    status='Pending',
                    initiated_by=user.username if user else 'system',
                    initiated_at=datetime.now() - timedelta(days=i * 2),
                    workflow_data=f'{{"notes": "Workflow initiated for opportunity {opportunity.project_title}"}}'
                )
                db.add(instance)
                created_instances.append(instance)
        
        print(f"Created {len(created_instances)} workflow instances")
        
        # Commit all changes
        db.commit()
        print("\n✅ Sample data creation completed successfully!")
        print(f"Created:")
        print(f"  - {len(created_roles)} roles")
        print(f"  - {len(created_users)} users")
        print(f"  - {len(created_activities)} activities")
        print(f"  - {len(created_proposals)} proposals")
        print(f"  - {len(created_templates)} workflow templates")
        print(f"  - {len(created_instances)} workflow instances")
        
    except Exception as e:
        print(f"❌ Error creating sample data: {str(e)}")
        db.rollback()
        raise
    finally:
        db.close()

if __name__ == "__main__":
    create_sample_data()
