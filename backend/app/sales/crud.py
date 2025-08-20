from sqlalchemy.orm import Session
from sqlalchemy import func, and_, or_
from typing import List, Optional, Dict, Tuple
from datetime import datetime, date, timedelta
from . import models, schemas
from sqlalchemy import func, or_
from ..projects import models as project_models, schemas as project_schemas

# Opportunity CRUD
def get_opportunity(db: Session, opportunity_id: int) -> Optional[models.Opportunity]:
    return db.query(models.Opportunity).filter(models.Opportunity.id == opportunity_id).first()

def get_opportunity_by_code(db: Session, opportunity_code: str) -> Optional[models.Opportunity]:
    return db.query(models.Opportunity).filter(models.Opportunity.opportunity_id == opportunity_code).first()

def get_opportunities(
    db: Session,
    skip: int = 0,
    limit: int = 100,
    stage: Optional[str] = None,
    sales_owner: Optional[str] = None,
    sales_owners: Optional[List[str]] = None,
) -> List[models.Opportunity]:
    query = db.query(models.Opportunity)

    if stage:
        query = query.filter(models.Opportunity.stage == stage)
    if sales_owners:
        # Build a tolerant set of owner identities: emails, usernames, and local-parts
        owner_keys = set()
        for so in sales_owners:
            if not so:
                continue
            lower = so.lower()
            owner_keys.add(lower)
            if '@' in lower:
                owner_keys.add(lower.split('@')[0])
        if owner_keys:
            query = query.filter(func.lower(models.Opportunity.sales_owner).in_(list(owner_keys)))
    elif sales_owner:
        # Support legacy data where sales_owner may be username while JWT sub is email (or vice versa)
        owner_local = sales_owner.split('@')[0] if '@' in sales_owner else sales_owner
        query = query.filter(
            or_(
                func.lower(models.Opportunity.sales_owner) == func.lower(sales_owner),
                func.lower(models.Opportunity.sales_owner) == func.lower(owner_local)
            )
        )

    return query.offset(skip).limit(limit).all()

def create_opportunity(db: Session, opportunity: schemas.OpportunityCreate) -> models.Opportunity:
    db_opportunity = models.Opportunity(**opportunity.model_dump())
    db.add(db_opportunity)
    db.commit()
    db.refresh(db_opportunity)
    return db_opportunity

def update_opportunity(db: Session, opportunity_id: int, 
                      opportunity: schemas.OpportunityUpdate) -> tuple[Optional[models.Opportunity], bool]:
    db_opportunity = get_opportunity(db, opportunity_id)
    if db_opportunity:
        update_data = opportunity.model_dump(exclude_unset=True)
        # Check if there are actual changes by comparing values
        has_changes = False
        if update_data:
            for field, value in update_data.items():
                current_value = getattr(db_opportunity, field)
                if current_value != value:
                    has_changes = True
                    setattr(db_opportunity, field, value)
            
            # Only commit and update timestamp if there are actual changes
            if has_changes:
                # Explicitly set updated_at to current timestamp
                db_opportunity.updated_at = func.now()
                db.commit()
                db.refresh(db_opportunity)
        
        return db_opportunity, has_changes
    return None, False

def delete_opportunity(db: Session, opportunity_id: int) -> bool:
    db_opportunity = get_opportunity(db, opportunity_id)
    if db_opportunity:
        # First delete all related sales activities
        db.query(models.SalesActivity).filter(models.SalesActivity.opportunity_id == opportunity_id).delete()
        
        # Then delete all related proposals
        db.query(models.Proposal).filter(models.Proposal.opportunity_id == opportunity_id).delete()
        
        # Delete conversion logs
        db.query(models.ConversionLog).filter(models.ConversionLog.opportunity_id == opportunity_id).delete()
        
        # Finally delete the opportunity itself
        db.delete(db_opportunity)
        db.commit()
        return True
    return False

# Sales Activity CRUD
def create_sales_activity(db: Session, activity: schemas.SalesActivityCreate) -> models.SalesActivity:
    db_activity = models.SalesActivity(**activity.model_dump())
    db.add(db_activity)
    db.commit()
    db.refresh(db_activity)
    return db_activity

def get_activities_by_opportunity(db: Session, opportunity_id: int, skip: int = 0, limit: int = 50) -> Tuple[List[models.SalesActivity], int]:
    q = db.query(models.SalesActivity).filter(
        models.SalesActivity.opportunity_id == opportunity_id
    ).order_by(models.SalesActivity.activity_date.desc())
    total = q.count()
    items = q.offset(skip).limit(limit).all()
    return items, total

def get_upcoming_activities(db: Session, sales_person: Optional[str] = None, 
                           days_ahead: int = 7) -> List[models.SalesActivity]:
    end_date = datetime.now() + timedelta(days=days_ahead)
    query = db.query(models.SalesActivity).filter(
        and_(
            models.SalesActivity.next_action_date.isnot(None),
            models.SalesActivity.next_action_date <= end_date,
            models.SalesActivity.next_action_date >= datetime.now()
        )
    )
    
    if sales_person:
        query = query.filter(models.SalesActivity.sales_person == sales_person)
    
    return query.order_by(models.SalesActivity.next_action_date).all()

def get_upcoming_activities_for_owners(db: Session, sales_people: List[str], days_ahead: int = 7) -> List[models.SalesActivity]:
    """Get upcoming activities for multiple owners (email/username/local-part tolerant)."""
    end_date = datetime.now() + timedelta(days=days_ahead)
    query = db.query(models.SalesActivity).filter(
        and_(
            models.SalesActivity.next_action_date.isnot(None),
            models.SalesActivity.next_action_date <= end_date,
            models.SalesActivity.next_action_date >= datetime.now()
        )
    )
    owner_keys: set[str] = set()
    for sp in sales_people:
        if not sp:
            continue
        lower = sp.lower()
        owner_keys.add(lower)
        if '@' in lower:
            owner_keys.add(lower.split('@')[0])
    if owner_keys:
        query = query.filter(func.lower(models.SalesActivity.sales_person).in_(list(owner_keys)))
    return query.order_by(models.SalesActivity.next_action_date).all()

# Proposal CRUD
def create_proposal(db: Session, proposal: schemas.ProposalCreate) -> models.Proposal:
    db_proposal = models.Proposal(**proposal.model_dump())
    db.add(db_proposal)
    db.commit()
    db.refresh(db_proposal)
    return db_proposal


def get_proposals_by_opportunity(db: Session, opportunity_id: int) -> List[models.Proposal]:
    return db.query(models.Proposal).filter(
        models.Proposal.opportunity_id == opportunity_id
    ).order_by(models.Proposal.created_at.desc()).all()

def update_proposal(db: Session, proposal_id: int, 
                   proposal: schemas.ProposalUpdate) -> Optional[models.Proposal]:
    db_proposal = db.query(models.Proposal).filter(models.Proposal.id == proposal_id).first()
    if db_proposal:
        update_data = proposal.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_proposal, field, value)
        db.commit()
        db.refresh(db_proposal)
    return db_proposal

# Conversion Logic
def convert_opportunity_to_project(db: Session, opportunity_id: int, 
                                  converted_by: str, project_manager: str,
                                  convert_value: Optional[float] = None,
                                  notes: Optional[str] = None) -> Dict:
    """
    Convert a won opportunity to a project automatically
    """
    # Get the opportunity
    opportunity = get_opportunity(db, opportunity_id)
    if not opportunity:
        raise ValueError("Opportunity not found")
    
    if opportunity.stage != "Won":
        raise ValueError("Only won opportunities can be converted to projects")
    
    # Check if already converted
    existing_conversion = db.query(models.ConversionLog).filter(
        models.ConversionLog.opportunity_id == opportunity_id
    ).first()
    
    if existing_conversion:
        raise ValueError("Opportunity already converted to project")
    
    # Create project from opportunity
    project_id = f"PRJ-{opportunity.opportunity_id}-{datetime.now().strftime('%Y%m%d')}"
    
    final_value = convert_value or opportunity.estimated_value
    variance_amount = final_value - opportunity.estimated_value
    variance_percentage = (variance_amount / opportunity.estimated_value) * 100 if opportunity.estimated_value > 0 else 0
    
    # Create project data
    project_data = {
        "project_id": project_id,
        "name": opportunity.project_title,
        "description": f"Converted from opportunity {opportunity.opportunity_id}\n\n{opportunity.description or ''}",
        "client_name": opportunity.client_name,
        "start_date": date.today(),
        "end_date": opportunity.expected_close_date or (date.today() + timedelta(days=90)),
        "estimated_hours": opportunity.estimated_hours or 0,
        "budget": final_value,
        "status": "Planning",
        "priority": opportunity.priority,
        "project_manager": project_manager
    }
    
    # Create the project
    from ..projects.crud import create_project
    from ..projects.schemas import ProjectCreate
    
    project_create = ProjectCreate(**project_data)
    created_project = create_project(db, project_create)
    
    # Log the conversion
    conversion_log = models.ConversionLog(
        opportunity_id=opportunity_id,
        project_id=created_project.project_id,
        converted_by=converted_by,
        conversion_type="Automatic",
        original_value=opportunity.estimated_value,
        final_project_value=final_value,
        variance_amount=variance_amount,
        variance_percentage=variance_percentage,
        notes=notes
    )
    
    db.add(conversion_log)
    db.commit()
    db.refresh(conversion_log)
    
    return {
        "success": True,
        "project": created_project,
        "conversion_log": conversion_log,
        "message": f"Opportunity {opportunity.opportunity_id} successfully converted to project {project_id}"
    }

# Analytics Functions
def get_sales_pipeline_analytics(
    db: Session,
    sales_person: Optional[str] = None,
    date_from: Optional[date] = None,
    date_to: Optional[date] = None,
    sales_owners: Optional[List[str]] = None,
) -> schemas.SalesPipelineAnalytics:
    """
    Get comprehensive sales pipeline analytics
    """
    query = db.query(models.Opportunity)
    
    # Apply filters
    # Filter by owners (supports single sales_person or multiple sales_owners)
    if sales_owners:
        owner_keys = set()
        for so in sales_owners:
            if not so:
                continue
            lower = so.lower()
            owner_keys.add(lower)
            if '@' in lower:
                owner_keys.add(lower.split('@')[0])
        if owner_keys:
            query = query.filter(func.lower(models.Opportunity.sales_owner).in_(list(owner_keys)))
    elif sales_person:
        owner_local = sales_person.split('@')[0] if '@' in sales_person else sales_person
        query = query.filter(
            or_(
                func.lower(models.Opportunity.sales_owner) == func.lower(sales_person),
                func.lower(models.Opportunity.sales_owner) == func.lower(owner_local)
            )
        )
    if date_from:
        query = query.filter(models.Opportunity.created_at >= date_from)
    if date_to:
        query = query.filter(models.Opportunity.created_at <= date_to)
    
    opportunities = query.all()
    
    # Calculate metrics
    total_opportunities = len(opportunities)
    total_pipeline_value = sum(opp.estimated_value for opp in opportunities)
    weighted_pipeline_value = sum(opp.estimated_value * (opp.probability / 100) for opp in opportunities)
    avg_deal_size = total_pipeline_value / total_opportunities if total_opportunities > 0 else 0
    
    # Conversion rate
    won_opportunities = [opp for opp in opportunities if opp.stage == "Won"]
    conversion_rate = (len(won_opportunities) / total_opportunities * 100) if total_opportunities > 0 else 0
    
    # Average sales cycle
    completed_opps = [opp for opp in opportunities if opp.actual_close_date and opp.created_at]
    avg_sales_cycle_days = 0
    if completed_opps:
        total_days = sum((opp.actual_close_date - opp.created_at.date()).days for opp in completed_opps)
        avg_sales_cycle_days = total_days / len(completed_opps)
    
    # Group by stage
    opportunities_by_stage = {}
    pipeline_by_stage = {}
    
    for stage in ["Lead", "Qualified", "Proposal", "Negotiation", "Negotiation Completed", "Won", "Lost"]:
        stage_opps = [opp for opp in opportunities if opp.stage == stage]
        opportunities_by_stage[stage] = len(stage_opps)
        pipeline_by_stage[stage] = sum(opp.estimated_value for opp in stage_opps)
    
    # Monthly trends (last 12 months)
    monthly_trends = []
    for i in range(12):
        month_start = date.today().replace(day=1) - timedelta(days=i*30)
        month_end = month_start + timedelta(days=30)
        
        month_opps = [opp for opp in opportunities 
                     if month_start <= opp.created_at.date() <= month_end]
        
        monthly_trends.append({
            "month": month_start.strftime("%Y-%m"),
            "opportunities": len(month_opps),
            "value": sum(opp.estimated_value for opp in month_opps),
            "won": len([opp for opp in month_opps if opp.stage == "Won"])
        })
    
    return schemas.SalesPipelineAnalytics(
        total_opportunities=total_opportunities,
        total_pipeline_value=total_pipeline_value,
        weighted_pipeline_value=weighted_pipeline_value,
        avg_deal_size=avg_deal_size,
        conversion_rate=conversion_rate,
        avg_sales_cycle_days=avg_sales_cycle_days,
        opportunities_by_stage=opportunities_by_stage,
        pipeline_by_stage=pipeline_by_stage,
        monthly_trends=monthly_trends
    )

def get_sales_performance(db: Session, sales_person: str,
                         target_period: Optional[str] = None) -> schemas.SalesPerformance:
    """
    Get individual sales person performance metrics
    """
    owner_local = sales_person.split('@')[0] if '@' in sales_person else sales_person
    query = db.query(models.Opportunity).filter(
        or_(
            func.lower(models.Opportunity.sales_owner) == func.lower(sales_person),
            func.lower(models.Opportunity.sales_owner) == func.lower(owner_local)
        )
    )
    
    opportunities = query.all()
    won_opportunities = [opp for opp in opportunities if opp.stage == "Won"]
    
    total_opportunities = len(opportunities)
    total_pipeline_value = sum(opp.estimated_value for opp in opportunities)
    won_deals = len(won_opportunities)
    won_value = sum(opp.estimated_value for opp in won_opportunities)
    conversion_rate = (won_deals / total_opportunities * 100) if total_opportunities > 0 else 0
    avg_deal_size = won_value / won_deals if won_deals > 0 else 0
    
    # Get target and calculate achievement
    target = db.query(models.SalesTarget).filter(
        and_(
            or_(
                func.lower(models.SalesTarget.sales_person) == func.lower(sales_person),
                func.lower(models.SalesTarget.sales_person) == func.lower(owner_local)
            ),
            models.SalesTarget.target_period == target_period
        )
    ).first() if target_period else None
    
    target_achievement = 0
    if target and target.revenue_target > 0:
        target_achievement = (won_value / target.revenue_target) * 100
    
    # Activities count
    activities_count = db.query(models.SalesActivity).filter(
        or_(
            func.lower(models.SalesActivity.sales_person) == func.lower(sales_person),
            func.lower(models.SalesActivity.sales_person) == func.lower(owner_local)
        )
    ).count()
    
    return schemas.SalesPerformance(
        sales_person=sales_person,
        total_opportunities=total_opportunities,
        total_pipeline_value=total_pipeline_value,
        won_deals=won_deals,
        won_value=won_value,
        conversion_rate=conversion_rate,
        avg_deal_size=avg_deal_size,
        target_achievement=target_achievement,
        activities_count=activities_count
    )

def get_team_sales_performance(db: Session, sales_owners: List[str], target_period: Optional[str] = None) -> schemas.SalesPerformance:
    """Aggregate performance for a team (multiple owners)."""
    # Build tolerant keys
    owner_keys: set[str] = set()
    for so in sales_owners:
        if not so:
            continue
        lower = so.lower()
        owner_keys.add(lower)
        if '@' in lower:
            owner_keys.add(lower.split('@')[0])

    query = db.query(models.Opportunity)
    if owner_keys:
        query = query.filter(func.lower(models.Opportunity.sales_owner).in_(list(owner_keys)))
    opportunities = query.all()

    won_opportunities = [opp for opp in opportunities if opp.stage == "Won"]
    total_opportunities = len(opportunities)
    total_pipeline_value = sum(opp.estimated_value for opp in opportunities)
    won_deals = len(won_opportunities)
    won_value = sum(opp.estimated_value for opp in won_opportunities)
    conversion_rate = (won_deals / total_opportunities * 100) if total_opportunities > 0 else 0
    avg_deal_size = won_value / won_deals if won_deals > 0 else 0

    # Sum targets across team
    target_total = 0.0
    if target_period and owner_keys:
        targets = db.query(models.SalesTarget).filter(
            and_(
                func.lower(models.SalesTarget.sales_person).in_(list(owner_keys)),
                models.SalesTarget.target_period == target_period,
            )
        ).all()
        target_total = sum(t.revenue_target or 0 for t in targets)
    target_achievement = (won_value / target_total * 100) if target_total > 0 else 0

    # Activities across team
    activities_count = 0
    if owner_keys:
        activities_count = db.query(models.SalesActivity).filter(
            func.lower(models.SalesActivity.sales_person).in_(list(owner_keys))
        ).count()

    return schemas.SalesPerformance(
        sales_person="team",
        total_opportunities=total_opportunities,
        total_pipeline_value=total_pipeline_value,
        won_deals=won_deals,
        won_value=won_value,
        conversion_rate=conversion_rate,
        avg_deal_size=avg_deal_size,
        target_achievement=target_achievement,
        activities_count=activities_count,
    )

# Sales Target CRUD
def create_sales_target(db: Session, target: schemas.SalesTargetCreate) -> models.SalesTarget:
    db_target = models.SalesTarget(**target.model_dump())
    db.add(db_target)
    db.commit()
    db.refresh(db_target)
    return db_target

def update_sales_target(db: Session, target_id: int, 
                       target: schemas.SalesTargetUpdate) -> Optional[models.SalesTarget]:
    db_target = db.query(models.SalesTarget).filter(models.SalesTarget.id == target_id).first()
    if db_target:
        update_data = target.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_target, field, value)
        db.commit()
        db.refresh(db_target)
    return db_target

# Lead Source CRUD
def create_lead_source(db: Session, source: schemas.LeadSourceCreate) -> models.LeadSource:
    db_source = models.LeadSource(**source.model_dump())
    db.add(db_source)
    db.commit()
    db.refresh(db_source)
    return db_source

def get_lead_sources(db: Session, active_only: bool = True) -> List[models.LeadSource]:
    query = db.query(models.LeadSource)
    if active_only:
        query = query.filter(models.LeadSource.is_active == True)
    return query.all()

def update_lead_source_metrics(db: Session, source_name: str):
    """
    Update lead source metrics based on opportunities
    """
    source = db.query(models.LeadSource).filter(
        models.LeadSource.source_name == source_name
    ).first()
    
    if source:
        # Count opportunities from this source
        opportunities = db.query(models.Opportunity).filter(
            models.Opportunity.source == source_name
        ).all()
        
        won_opportunities = [opp for opp in opportunities if opp.stage == "Won"]
        
        source.total_leads = len(opportunities)
        source.total_conversions = len(won_opportunities)
        source.total_revenue = sum(opp.estimated_value for opp in won_opportunities)
        source.conversion_rate = (len(won_opportunities) / len(opportunities) * 100) if opportunities else 0
        
        db.commit()
        db.refresh(source)
    
    return source


# Lookup Values CRUD operations
def get_all_lookup_values(db: Session, active_only: bool = False):
    """Get all lookup values across all categories"""
    query = db.query(models.LookupValue)
    if active_only:
        query = query.filter(models.LookupValue.is_active == True)
    return query.order_by(models.LookupValue.category, models.LookupValue.sort_order, models.LookupValue.value).all()

def get_lookup_values_by_category(db: Session, category: str, active_only: bool = True):
    """Get all lookup values for a specific category"""
    query = db.query(models.LookupValue).filter(models.LookupValue.category == category)
    
    if active_only:
        query = query.filter(models.LookupValue.is_active == True)
    
    return query.order_by(models.LookupValue.sort_order, models.LookupValue.value).all()


def get_lookup_value_by_id(db: Session, lookup_id: int):
    """Get a specific lookup value by ID"""
    return db.query(models.LookupValue).filter(models.LookupValue.id == lookup_id).first()


def get_lookup_value_by_category_and_value(db: Session, category: str, value: str):
    """Get a lookup value by category and value"""
    return db.query(models.LookupValue).filter(
        models.LookupValue.category == category,
        models.LookupValue.value == value
    ).first()


def get_lookup_value(db: Session, lookup_id: int):
    """Get a specific lookup value by ID (alias for consistency)"""
    return get_lookup_value_by_id(db, lookup_id)


def create_lookup_value(db: Session, lookup: schemas.LookupValueCreate):
    """Create a new lookup value"""
    db_lookup = models.LookupValue(**lookup.dict())
    db.add(db_lookup)
    db.commit()
    db.refresh(db_lookup)
    return db_lookup


def update_lookup_value(db: Session, lookup_id: int, lookup: schemas.LookupValueUpdate):
    """Update an existing lookup value"""
    db_lookup = db.query(models.LookupValue).filter(models.LookupValue.id == lookup_id).first()
    if db_lookup:
        for key, value in lookup.dict(exclude_unset=True).items():
            setattr(db_lookup, key, value)
        db.commit()
        db.refresh(db_lookup)
    return db_lookup


def delete_lookup_value(db: Session, lookup_id: int):
    """Delete a lookup value (or mark as inactive)"""
    db_lookup = db.query(models.LookupValue).filter(models.LookupValue.id == lookup_id).first()
    if db_lookup:
        # Instead of deleting, mark as inactive to preserve data integrity
        db_lookup.is_active = False
        db.commit()
        db.refresh(db_lookup)
    return db_lookup


def get_all_categories(db: Session):
    """Get all unique categories from lookup values"""
    return db.query(models.LookupValue.category).distinct().all()

"""
Removed workflow and bid approval CRUD helpers as part of sales module slimming.
"""
