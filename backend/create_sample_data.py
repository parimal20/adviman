#!/usr/bin/env python3
"""
Sample data creation script for S&M enhancements
"""
import requests
import json
from datetime import datetime, timedelta

BASE_URL = "http://localhost:8000/api/v1/sales"

def create_basic_activities():
    """Create sample activities using basic schema"""
    activities = [
        {
            "opportunity_id": 1,
            "activity_type": "Client Meeting",
            "subject": "Initial Discovery Meeting",
            "description": "Discovery meeting with ABC Corp about their SCADA requirements for power plant automation",
            "activity_date": "2025-08-10T10:00:00",
            "duration_minutes": 90,
            "outcome": "Positive response, client interested in cybersecurity solutions",
            "next_action": "Prepare technical proposal",
            "next_action_date": "2025-08-15T14:00:00",
            "sales_person": "John Smith"
        },
        {
            "opportunity_id": 2,
            "activity_type": "Phone Call",
            "subject": "Follow-up on DCS Requirements",
            "description": "Discussed DCS solution requirements for chemical plant modernization",
            "activity_date": "2025-08-09T15:30:00",
            "duration_minutes": 45,
            "outcome": "Client needs more details on integration capabilities",
            "next_action": "Send technical documentation",
            "next_action_date": "2025-08-12T10:00:00",
            "sales_person": "Sarah Johnson"
        },
        {
            "opportunity_id": 3,
            "activity_type": "Site Visit",
            "subject": "Technical Assessment Visit",
            "description": "On-site technical assessment for water treatment SCADA upgrade",
            "activity_date": "2025-08-08T09:00:00",
            "duration_minutes": 240,
            "outcome": "Comprehensive assessment completed, solution scope defined",
            "next_action": "Prepare detailed quotation",
            "next_action_date": "2025-08-20T16:00:00",
            "sales_person": "Mike Chen"
        },
        {
            "opportunity_id": 1,
            "activity_type": "Email",
            "subject": "Technical Proposal Sent",
            "description": "Sent comprehensive technical proposal for SCADA cybersecurity solution",
            "activity_date": "2025-08-07T16:45:00",
            "duration_minutes": 30,
            "outcome": "Proposal delivered, awaiting client review",
            "next_action": "Follow up on proposal status",
            "next_action_date": "2025-08-14T11:00:00",
            "sales_person": "John Smith"
        }
    ]
    
    print("📝 Creating Basic Activities...")
    for activity in activities:
        try:
            response = requests.post(f"{BASE_URL}/activities/", json=activity)
            if response.status_code == 200:
                print(f"✅ Created activity: {activity['subject']}")
            else:
                print(f"❌ Failed to create activity {activity['subject']}: {response.status_code}")
                print(f"   Response: {response.text[:200]}...")
        except Exception as e:
            print(f"❌ Error creating activity {activity['subject']}: {e}")

def create_basic_proposals():
    """Create basic proposals"""
    proposals = [
        {
            "proposal_id": "PROP-001",
            "opportunity_id": 1,
            "proposal_title": "ABC Corp SCADA Cybersecurity",
            "proposal_value": 2500000.0,
            "status": "Draft",
            "created_by": "John Smith",
            "valid_until": "2025-09-30"
        },
        {
            "proposal_id": "PROP-002", 
            "opportunity_id": 2,
            "proposal_title": "Chemical Plant DCS Modernization",
            "proposal_value": 4200000.0,
            "status": "Under Review",
            "created_by": "Sarah Johnson",
            "valid_until": "2025-10-15"
        },
        {
            "proposal_id": "PROP-003",
            "opportunity_id": 3,
            "proposal_title": "Water Treatment SCADA Upgrade",
            "proposal_value": 1800000.0,
            "status": "Approved",
            "created_by": "Mike Chen",
            "valid_until": "2025-11-30"
        }
    ]
    
    print("📋 Creating Basic Proposals...")
    for proposal in proposals:
        try:
            response = requests.post(f"{BASE_URL}/proposals/", json=proposal)
            if response.status_code == 200:
                print(f"✅ Created proposal: {proposal['proposal_title']}")
            else:
                print(f"❌ Failed to create proposal {proposal['proposal_title']}: {response.status_code}")
                print(f"   Response: {response.text[:200]}...")
        except Exception as e:
            print(f"❌ Error creating proposal {proposal['proposal_title']}: {e}")

def create_workflow_templates():
    """Create workflow templates with proper schema"""
    templates = [
        {
            "template_name": "Proposal Approval",
            "template_type": "approval",
            "description": "Standard workflow for proposal approval process",
            "created_by": "Admin"
        },
        {
            "template_name": "High Value Deal",
            "template_type": "approval", 
            "description": "Approval workflow for deals above 1M",
            "created_by": "Admin"
        },
        {
            "template_name": "Discount Approval",
            "template_type": "approval",
            "description": "Workflow for discount approvals",
            "created_by": "Admin"
        }
    ]
    
    print("⚡ Creating Workflow Templates...")
    for template in templates:
        try:
            # Add created_by as query parameter and remove from body
            created_by = template.pop('created_by')
            response = requests.post(f"{BASE_URL}/workflows/templates/?created_by={created_by}", json=template)
            if response.status_code == 200:
                print(f"✅ Created workflow template: {template['template_name']}")
            else:
                print(f"❌ Failed to create workflow template {template['template_name']}: {response.status_code}")
                print(f"   Response: {response.text[:200]}...")
        except Exception as e:
            print(f"❌ Error creating workflow template {template['template_name']}: {e}")

def create_workflow_instances():
    """Create workflow instances with proper schema"""
    instances = [
        {
            "template_id": 1,
            "reference_type": "proposal",
            "reference_id": 1,
            "initiated_by": "John Smith",
            "current_step": 2,
            "status": "pending",
            "priority": "High"
        },
        {
            "template_id": 2,
            "reference_type": "proposal", 
            "reference_id": 2,
            "initiated_by": "Sarah Johnson",
            "current_step": 3,
            "status": "pending",
            "priority": "High"
        },
        {
            "template_id": 1,
            "reference_type": "proposal",
            "reference_id": 3,
            "initiated_by": "Mike Chen",
            "current_step": 3,
            "status": "completed",
            "priority": "Medium"
        }
    ]
    
    print("🔄 Creating Workflow Instances...")
    for instance in instances:
        try:
            response = requests.post(f"{BASE_URL}/workflows/instances/", json=instance)
            if response.status_code == 200:
                print(f"✅ Created workflow instance for reference {instance['reference_id']}")
            else:
                print(f"❌ Failed to create workflow instance: {response.status_code}")
                print(f"   Response: {response.text[:200]}...")
        except Exception as e:
            print(f"❌ Error creating workflow instance: {e}")

def create_activity_remarks():
    """Create activity remarks with proper schema"""
    remarks = [
        {
            "remark_text": "Client showed strong interest in our cybersecurity approach. They mentioned previous security incidents.",
            "activity_id": 1,
            "created_by": "John Smith",
            "remark_type": "client_feedback"
        },
        {
            "remark_text": "Need to prepare detailed security architecture diagram for next meeting.",
            "activity_id": 1,
            "created_by": "John Smith",
            "remark_type": "internal_note"
        },
        {
            "remark_text": "Client requested ROI analysis for the DCS modernization project.",
            "activity_id": 2,
            "created_by": "Sarah Johnson",
            "remark_type": "action_item"
        },
        {
            "remark_text": "Site assessment revealed legacy system compatibility issues that need addressing.",
            "activity_id": 3,
            "created_by": "Mike Chen",
            "remark_type": "technical_note"
        }
    ]
    
    print("💬 Creating Activity Remarks...")
    for remark in remarks:
        try:
            activity_id = remark.pop('activity_id')
            response = requests.post(f"{BASE_URL}/activities/{activity_id}/remarks/", json=remark)
            if response.status_code == 200:
                print(f"✅ Created remark for activity {activity_id}")
            else:
                print(f"❌ Failed to create remark: {response.status_code}")
                print(f"   Response: {response.text[:200]}...")
        except Exception as e:
            print(f"❌ Error creating remark: {e}")

def main():
    print("🚀 Creating S&M Enhancement Sample Data...\n")
    
    # Create basic sample data using existing schemas
    create_basic_activities()
    print()
    
    create_basic_proposals()
    print()
    
    create_workflow_templates()
    print()
    
    create_workflow_instances()
    print()
    
    create_activity_remarks()
    print()
    
    print("✅ Sample data creation completed!")
    print("\n🎯 You can now view the S&M enhancements at:")
    print("   - Activity Trail: http://localhost:3000/sales (Tab 4)")
    print("   - Proposals: http://localhost:3000/sales (Tab 5)")
    print("   - User Roles: http://localhost:3000/sales (Tab 6) - Already has 3 roles")
    print("   - Workflows: http://localhost:3000/sales (Tab 7)")
    print("\n📊 Summary:")
    print("   - ✅ User Roles: 3 roles (Sales Rep, Manager, Director)")
    print("   - 📝 Activities: 4 sample activities with remarks")
    print("   - 📋 Proposals: 3 sample proposals")
    print("   - ⚡ Workflows: 3 templates + 3 instances")

if __name__ == "__main__":
    main()
