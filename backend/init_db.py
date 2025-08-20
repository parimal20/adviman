#!/usr/bin/env python3
"""
Script to initialize the sales database with sample lookup values
"""

from app.core.database import SessionLocal, engine
from app.sales import models, crud, schemas

def init_db():
    """Initialize database with sample lookup data"""
    
    # Create tables
    models.Base.metadata.create_all(bind=engine)
    
    # Create database session
    db = SessionLocal()
    
    try:
        # Sample lookup values
        sample_lookups = [
            # Industries
            {"category": "industry", "value": "Renewable Energy", "display_name": "Renewable Energy", "sort_order": 1},
            {"category": "industry", "value": "Data Centres", "display_name": "Data Centres", "sort_order": 2},
            {"category": "industry", "value": "Technology", "display_name": "Technology", "sort_order": 3},
            {"category": "industry", "value": "Manufacturing", "display_name": "Manufacturing", "sort_order": 4},
            {"category": "industry", "value": "Healthcare", "display_name": "Healthcare", "sort_order": 5},
            
            # Verticals
            {"category": "vertical", "value": "SOLAR", "display_name": "Solar Power", "sort_order": 1},
            {"category": "vertical", "value": "EMS", "display_name": "Energy Management Systems", "sort_order": 2},
            {"category": "vertical", "value": "Software", "display_name": "Software Development", "sort_order": 3},
            {"category": "vertical", "value": "Hardware", "display_name": "Hardware Solutions", "sort_order": 4},
            {"category": "vertical", "value": "Consulting", "display_name": "Consulting Services", "sort_order": 5},
            
            # Solutions
            {"category": "solution", "value": "SCADA", "display_name": "SCADA Systems", "sort_order": 1},
            {"category": "solution", "value": "Cloud", "display_name": "Cloud Solutions", "sort_order": 2},
            {"category": "solution", "value": "Custom Development", "display_name": "Custom Development", "sort_order": 3},
            {"category": "solution", "value": "ERP", "display_name": "Enterprise Resource Planning", "sort_order": 4},
            {"category": "solution", "value": "Mobile App", "display_name": "Mobile Applications", "sort_order": 5},
            
            # Stages
            {"category": "stage", "value": "Lead", "display_name": "Lead", "sort_order": 1},
            {"category": "stage", "value": "Qualified", "display_name": "Qualified", "sort_order": 2},
            {"category": "stage", "value": "Proposal", "display_name": "Proposal", "sort_order": 3},
            {"category": "stage", "value": "Negotiation", "display_name": "Negotiation", "sort_order": 4},
            {"category": "stage", "value": "Closed Won", "display_name": "Closed Won", "sort_order": 5},
            {"category": "stage", "value": "Closed Lost", "display_name": "Closed Lost", "sort_order": 6},
            
            # Priority
            {"category": "priority", "value": "Low", "display_name": "Low", "sort_order": 1},
            {"category": "priority", "value": "Medium", "display_name": "Medium", "sort_order": 2},
            {"category": "priority", "value": "High", "display_name": "High", "sort_order": 3},
            {"category": "priority", "value": "Critical", "display_name": "Critical", "sort_order": 4},
            
            # Sources
            {"category": "source", "value": "Website", "display_name": "Website", "sort_order": 1},
            {"category": "source", "value": "Referral", "display_name": "Referral", "sort_order": 2},
            {"category": "source", "value": "Cold Call", "display_name": "Cold Call", "sort_order": 3},
            {"category": "source", "value": "LinkedIn", "display_name": "LinkedIn", "sort_order": 4},
            {"category": "source", "value": "Trade Show", "display_name": "Trade Show", "sort_order": 5},
            {"category": "source", "value": "Email Campaign", "display_name": "Email Campaign", "sort_order": 6},
            
            # Departments
            {"category": "department", "value": "Sales", "display_name": "Sales", "sort_order": 1},
            {"category": "department", "value": "Marketing", "display_name": "Marketing", "sort_order": 2},
            {"category": "department", "value": "Finance", "display_name": "Finance", "sort_order": 3},
            {"category": "department", "value": "HR", "display_name": "Human Resources", "sort_order": 4},
            {"category": "department", "value": "Projects", "display_name": "Projects", "sort_order": 5},
            {"category": "department", "value": "Travel", "display_name": "Travel & Expense", "sort_order": 6},
        ]
        
        # Create lookup values
        created_count = 0
        for lookup_data in sample_lookups:
            # Check if lookup already exists
            existing = crud.get_lookup_value_by_category_and_value(
                db, lookup_data["category"], lookup_data["value"]
            )
            if not existing:
                lookup_create = schemas.LookupValueCreate(**lookup_data)
                crud.create_lookup_value(db=db, lookup=lookup_create)
                created_count += 1
                print(f"Created: {lookup_data['category']} - {lookup_data['value']}")
            else:
                print(f"Exists: {lookup_data['category']} - {lookup_data['value']}")
        
        print(f"\nDatabase initialization complete!")
        print(f"Created {created_count} new lookup values")
        
    except Exception as e:
        print(f"Error initializing database: {str(e)}")
        raise
    finally:
        db.close()

if __name__ == "__main__":
    print("Initializing sales database...")
    init_db()
