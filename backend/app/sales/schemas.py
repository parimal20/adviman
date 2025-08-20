from pydantic import BaseModel, EmailStr
from typing import Optional, List, Any
from datetime import datetime, date

# Opportunity Schemas
class OpportunityBase(BaseModel):
    opportunity_id: str
    client_name: str
    contact_person: str
    email: EmailStr
    phone: Optional[str] = None
    industry: Optional[str] = None  # Renewable Energy, Electrical Power & Utilities, Water Stations / Water Scada, Process Industries, Marine & Offshore, Data Centres, Small & Medium Industries, Mining & Metals, Agriculture
    vertical: Optional[str] = None  # BESS, SOLAR, WIND, GH2, SAS, EMS, WATER SCADA, DCS
    solution: Optional[str] = None  # SCADA, DCS, PLC, HMI, Historian, Cybersecurity, Cloud, Analytics, AI/ML, IoT
    project_title: str
    description: Optional[str] = None
    estimated_value: float
    estimated_hours: Optional[float] = None
    probability: int = 50
    stage: str = "Lead"
    source: str = "Website"
    sales_owner: str
    expected_close_date: Optional[date] = None
    priority: str = "Medium"
    region: Optional[str] = None
    
    # Purchase Order fields
    po_number: Optional[str] = None
    po_date: Optional[date] = None
    po_value: Optional[float] = None
    po_received_date: Optional[date] = None

class OpportunityCreate(OpportunityBase):
    pass

class OpportunityUpdate(BaseModel):
    client_name: Optional[str] = None
    contact_person: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    industry: Optional[str] = None
    vertical: Optional[str] = None
    solution: Optional[str] = None
    project_title: Optional[str] = None
    description: Optional[str] = None
    estimated_value: Optional[float] = None
    estimated_hours: Optional[float] = None
    probability: Optional[int] = None
    stage: Optional[str] = None
    source: Optional[str] = None
    sales_owner: Optional[str] = None
    expected_close_date: Optional[date] = None
    actual_close_date: Optional[date] = None
    reason_lost: Optional[str] = None
    competitor: Optional[str] = None
    next_follow_up: Optional[datetime] = None
    priority: Optional[str] = None
    region: Optional[str] = None
    
    # Purchase Order fields
    po_number: Optional[str] = None
    po_date: Optional[date] = None
    po_value: Optional[float] = None
    po_received_date: Optional[date] = None

class Opportunity(OpportunityBase):
    id: int
    actual_close_date: Optional[date] = None
    reason_lost: Optional[str] = None
    competitor: Optional[str] = None
    next_follow_up: Optional[datetime] = None
    po_number: Optional[str] = None
    po_date: Optional[date] = None
    po_value: Optional[float] = None
    po_received_date: Optional[date] = None
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

# Sales Activity Schemas
class SalesActivityBase(BaseModel):
    opportunity_id: int
    activity_type: str
    subject: str
    description: Optional[str] = None
    activity_date: datetime
    duration_minutes: Optional[int] = None
    outcome: Optional[str] = None
    next_action: Optional[str] = None
    next_action_date: Optional[datetime] = None
    sales_person: str

class SalesActivityCreate(SalesActivityBase):
    pass

class SalesActivity(SalesActivityBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

class PaginatedActivities(BaseModel):
    items: List[SalesActivity]
    total: int
    skip: int
    limit: int

# Proposal Schemas
class ProposalBase(BaseModel):
    proposal_id: str
    opportunity_id: int
    proposal_title: str
    proposal_value: float
    proposed_hours: Optional[float] = None
    proposed_timeline_weeks: Optional[int] = None
    proposal_status: str = "Draft"
    sent_date: Optional[date] = None
    response_deadline: Optional[date] = None
    terms_conditions: Optional[str] = None
    payment_terms: Optional[str] = None
    validity_days: int = 30
    created_by: str
    
    # Enhanced Document Tracking
    document_number: Optional[str] = None
    document_version: str = "1.0"
    submission_date: Optional[date] = None

class ProposalCreate(ProposalBase):
    pass

class ProposalUpdate(BaseModel):
    proposal_title: Optional[str] = None
    proposal_value: Optional[float] = None
    proposed_hours: Optional[float] = None
    proposed_timeline_weeks: Optional[int] = None
    proposal_status: Optional[str] = None
    sent_date: Optional[date] = None
    response_deadline: Optional[date] = None
    actual_response_date: Optional[date] = None
    terms_conditions: Optional[str] = None
    payment_terms: Optional[str] = None
    validity_days: Optional[int] = None
    revision_count: Optional[int] = None
    
    # Enhanced Document Tracking
    document_number: Optional[str] = None
    document_version: Optional[str] = None
    submission_date: Optional[date] = None

class Proposal(ProposalBase):
    id: int
    actual_response_date: Optional[date] = None
    proposal_file_path: Optional[str] = None
    revision_count: int = 0
    document_number: Optional[str] = None
    document_version: str = "1.0"
    submission_date: Optional[date] = None
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

# Conversion Log Schemas
class ConversionLogBase(BaseModel):
    opportunity_id: int
    project_id: str
    converted_by: str
    conversion_type: str = "Automatic"
    original_value: Optional[float] = None
    final_project_value: Optional[float] = None
    variance_amount: Optional[float] = None
    variance_percentage: Optional[float] = None
    notes: Optional[str] = None

class ConversionLogCreate(ConversionLogBase):
    pass

class ConversionLog(ConversionLogBase):
    id: int
    conversion_date: datetime
    created_at: datetime

    class Config:
        from_attributes = True

# Sales Target Schemas
class SalesTargetBase(BaseModel):
    sales_person: str
    target_period: str
    revenue_target: float
    deals_target: Optional[int] = None
    activities_target: Optional[int] = None
    conversion_rate_target: Optional[float] = None

class SalesTargetCreate(SalesTargetBase):
    pass

class SalesTargetUpdate(BaseModel):
    revenue_target: Optional[float] = None
    deals_target: Optional[int] = None
    activities_target: Optional[int] = None
    conversion_rate_target: Optional[float] = None
    actual_revenue: Optional[float] = None
    actual_deals: Optional[int] = None
    actual_activities: Optional[int] = None
    actual_conversion_rate: Optional[float] = None

class SalesTarget(SalesTargetBase):
    id: int
    actual_revenue: float = 0.0
    actual_deals: int = 0
    actual_activities: int = 0
    actual_conversion_rate: float = 0.0
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

# Lead Source Schemas
class LeadSourceBase(BaseModel):
    source_name: str
    source_type: str
    cost_per_lead: float = 0.0
    is_active: bool = True

class LeadSourceCreate(LeadSourceBase):
    pass

class LeadSourceUpdate(BaseModel):
    source_name: Optional[str] = None
    source_type: Optional[str] = None
    cost_per_lead: Optional[float] = None
    conversion_rate: Optional[float] = None
    total_leads: Optional[int] = None
    total_conversions: Optional[int] = None
    total_revenue: Optional[float] = None
    is_active: Optional[bool] = None

class LeadSource(LeadSourceBase):
    id: int
    conversion_rate: float = 0.0
    total_leads: int = 0
    total_conversions: int = 0
    total_revenue: float = 0.0
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

# Analytics Schemas
class SalesPipelineAnalytics(BaseModel):
    total_opportunities: int
    total_pipeline_value: float
    weighted_pipeline_value: float
    avg_deal_size: float
    conversion_rate: float
    avg_sales_cycle_days: float
    opportunities_by_stage: dict
    pipeline_by_stage: dict
    monthly_trends: List[dict]

class SalesPerformance(BaseModel):
    sales_person: str
    total_opportunities: int
    total_pipeline_value: float
    won_deals: int
    won_value: float
    conversion_rate: float
    avg_deal_size: float
    target_achievement: float
    activities_count: int

# Conversion Request Schema
class ConversionRequest(BaseModel):
    opportunity_id: int
    project_manager: str
    convert_value: Optional[float] = None
    notes: Optional[str] = None


# Lookup Values Schemas
class LookupValueBase(BaseModel):
    category: str
    value: str
    display_name: Optional[str] = None
    description: Optional[str] = None
    sort_order: Optional[int] = 0
    is_active: Optional[bool] = True


class LookupValueCreate(LookupValueBase):
    pass


class LookupValueUpdate(BaseModel):
    value: Optional[str] = None
    display_name: Optional[str] = None
    description: Optional[str] = None
    sort_order: Optional[int] = None
    is_active: Optional[bool] = None


class LookupValue(LookupValueBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

"""
Workflows and bid approvals schemas removed during sales module cleanup.
"""
