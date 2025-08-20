#!/usr/bin/env python3
"""
Basic sample data creation for Sales Activities using current database schema
"""

import sys
import os
from datetime import datetime, timedelta

# Add the app directory to Python path
sys.path.append('/code')

from app.core.database import SessionLocal, engine
from sqlalchemy import text

def create_basic_sample_data():
    db = SessionLocal()
    try:
        print("Starting basic sample data creation...")
        
        # Get existing opportunities
        result = db.execute(text("SELECT id, project_title FROM opportunities LIMIT 10"))
        opportunities = result.fetchall()
        
        if not opportunities:
            print("No opportunities found. Please create some opportunities first.")
            return
        
        print(f"Found {len(opportunities)} opportunities")
        
        # Check if activities already exist
        result = db.execute(text("SELECT COUNT(*) FROM sales_activities"))
        existing_activities = result.scalar()
        
        if existing_activities > 0:
            print(f"Found {existing_activities} existing activities.")
        
        # Create Sample Activities using direct SQL to match exact schema
        print("Creating sample activities...")
        activities_data = [
            {
                'activity_type': 'Call',
                'subject': 'Initial discovery call with client',
                'description': 'Discussed budget requirements and timeline. Client interested in Q4 implementation.',
                'outcome': 'Positive',
                'sales_person': 'John Smith',
                'duration_minutes': 45
            },
            {
                'activity_type': 'Email',
                'subject': 'Proposal follow-up',
                'description': 'Clarified technical requirements and provided additional documentation.',
                'outcome': 'Neutral',
                'sales_person': 'Sarah Wilson',
                'duration_minutes': 15
            },
            {
                'activity_type': 'Meeting',
                'subject': 'Product demonstration session',
                'description': 'Demonstrated key features. Client impressed with automation capabilities.',
                'outcome': 'Positive',
                'sales_person': 'Mike Johnson',
                'duration_minutes': 90
            },
            {
                'activity_type': 'Call',
                'subject': 'Negotiation discussion',
                'description': 'Discussed pricing options and contract terms. Need to follow up on customization requirements.',
                'outcome': 'Neutral',
                'sales_person': 'John Smith',
                'duration_minutes': 30
            },
            {
                'activity_type': 'Meeting',
                'subject': 'Stakeholder alignment meeting',
                'description': 'Met with decision makers. Identified key concerns about integration.',
                'outcome': 'Neutral',
                'sales_person': 'Sarah Wilson',
                'duration_minutes': 60
            }
        ]
        
        created_count = 0
        for i, activity_data in enumerate(activities_data):
            # Use opportunity in round-robin fashion
            opportunity = opportunities[i % len(opportunities)]
            activity_date = datetime.now() - timedelta(days=i * 2)
            next_action_date = datetime.now() + timedelta(days=3)
            
            # Insert using raw SQL to avoid SQLAlchemy model issues
            insert_sql = text("""
                INSERT INTO sales_activities 
                (opportunity_id, activity_type, subject, description, outcome, 
                 sales_person, duration_minutes, activity_date, next_action_date, next_action)
                VALUES 
                (:opportunity_id, :activity_type, :subject, :description, :outcome,
                 :sales_person, :duration_minutes, :activity_date, :next_action_date, :next_action)
            """)
            
            db.execute(insert_sql, {
                'opportunity_id': opportunity.id,
                'activity_type': activity_data['activity_type'],
                'subject': activity_data['subject'],
                'description': activity_data['description'],
                'outcome': activity_data['outcome'],
                'sales_person': activity_data['sales_person'],
                'duration_minutes': activity_data['duration_minutes'],
                'activity_date': activity_date,
                'next_action_date': next_action_date,
                'next_action': f"Follow up on {activity_data['subject'].lower()}"
            })
            created_count += 1
        
        db.commit()
        print(f"Created {created_count} activities")
        
        # Verify creation
        result = db.execute(text("SELECT COUNT(*) FROM sales_activities"))
        total_activities = result.scalar()
        print(f"\n✅ Sample data creation completed!")
        print(f"Total activities in database: {total_activities}")
        
        # Show some sample data
        result = db.execute(text("""
            SELECT sa.activity_type, sa.subject, sa.sales_person, o.project_title 
            FROM sales_activities sa 
            JOIN opportunities o ON sa.opportunity_id = o.id 
            LIMIT 5
        """))
        
        print(f"\nSample activities created:")
        for row in result:
            print(f"  - {row.activity_type}: {row.subject} by {row.sales_person} for '{row.project_title}'")
        
    except Exception as e:
        print(f"❌ Error creating sample data: {str(e)}")
        db.rollback()
        raise
    finally:
        db.close()

if __name__ == "__main__":
    create_basic_sample_data()
