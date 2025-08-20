#!/usr/bin/env python3
"""
Simple sample data seeding script for S&M basic features
Creates minimal sample data using existing database schema
"""

import sys
import os
from datetime import datetime, timedelta

# Add the app directory to Python path
sys.path.append('/code')

from app.core.database import SessionLocal
from app.sales.models import SalesActivity, Opportunity

def create_simple_sample_data():
    db = SessionLocal()
    try:
        print("Starting simple sample data creation...")
        
        # Get existing opportunities to link activities
        opportunities = db.query(Opportunity).all()
        if not opportunities:
            print("No opportunities found. Please create some opportunities first.")
            return
        
        print(f"Found {len(opportunities)} opportunities")
        
        # Check if activities already exist
        existing_activities = db.query(SalesActivity).count()
        if existing_activities > 0:
            print(f"Found {existing_activities} existing activities. Skipping activity creation.")
        else:
            # Create Sample Activities using only available fields
            print("Creating sample activities...")
            activities_data = [
                {
                    'activity_type': 'Call',
                    'subject': 'Initial discovery call with client',
                    'description': 'Discussed budget requirements and timeline. Client interested in Q4 implementation.',
                    'outcome': 'Positive',
                    'sales_person': 'John Smith'
                },
                {
                    'activity_type': 'Email',
                    'subject': 'Proposal follow-up',
                    'description': 'Clarified technical requirements and provided additional documentation.',
                    'outcome': 'Neutral',
                    'sales_person': 'Sarah Wilson'
                },
                {
                    'activity_type': 'Meeting',
                    'subject': 'Product demonstration session',
                    'description': 'Demonstrated key features. Client impressed with automation capabilities.',
                    'outcome': 'Positive',
                    'sales_person': 'Mike Johnson'
                },
                {
                    'activity_type': 'Call',
                    'subject': 'Negotiation discussion',
                    'description': 'Discussed pricing options and contract terms. Need to follow up on customization requirements.',
                    'outcome': 'Neutral',
                    'sales_person': 'John Smith'
                },
                {
                    'activity_type': 'Meeting',
                    'subject': 'Stakeholder alignment meeting',
                    'description': 'Met with decision makers. Identified key concerns about integration.',
                    'outcome': 'Neutral',
                    'sales_person': 'Sarah Wilson'
                }
            ]
            
            created_activities = []
            for i, activity_data in enumerate(activities_data):
                opportunity = opportunities[i % len(opportunities)]
                
                activity = SalesActivity(
                    opportunity_id=opportunity.id,
                    sales_person=activity_data['sales_person'],
                    activity_type=activity_data['activity_type'],
                    subject=activity_data['subject'],
                    description=activity_data['description'],
                    outcome=activity_data['outcome'],
                    activity_date=datetime.now() - timedelta(days=i * 2)
                )
                db.add(activity)
                created_activities.append(activity)
            
            db.commit()
            print(f"Created {len(created_activities)} activities")
        
        # Print summary
        total_activities = db.query(SalesActivity).count()
        print(f"\n✅ Sample data creation completed!")
        print(f"Total activities in database: {total_activities}")
        
    except Exception as e:
        print(f"❌ Error creating sample data: {str(e)}")
        db.rollback()
        raise
    finally:
        db.close()

if __name__ == "__main__":
    create_simple_sample_data()
