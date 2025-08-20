from sqlalchemy import Column, Integer, String, DateTime, Float, Text, Date, Boolean, ForeignKey, JSON
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.core.database import Base

class Opportunity(Base):
    __tablename__ = "opportunities"
    
    id = Column(Integer, primary_key=True, index=True)
    opportunity_id = Column(String, unique=True, nullable=False)
    client_name = Column(String, nullable=False)
    contact_person = Column(String, nullable=False)
    email = Column(String, nullable=False)
    phone = Column(String)
    industry = Column(String)  # Renewable Energy, Electrical Power & Utilities, Water Stations / Water Scada, Process Industries, Marine & Offshore, Data Centres, Small & Medium Industries, Mining & Metals, Agriculture
    vertical = Column(String)  # BESS, SOLAR, WIND, GH2, SAS, EMS, WATER SCADA, DCS
    solution = Column(String)  # SCADA, DCS, PLC, HMI, Historian, Cybersecurity, Cloud, Analytics, AI/ML, IoT
    project_title = Column(String, nullable=False)
    description = Column(Text)
    estimated_value = Column(Float, nullable=False)
    estimated_hours = Column(Float)
    probability = Column(Integer, default=50)  # 0-100%
    stage = Column(String, default="Lead")  # Lead, Qualified, Proposal, Negotiation, Negotiation Completed, Won, Lost
    source = Column(String, default="Website")  # Website, Referral, Cold Call, LinkedIn, Trade Show, Advertisement, Other
    sales_owner = Column(String, nullable=False)
    expected_close_date = Column(Date)
    actual_close_date = Column(Date)
    reason_lost = Column(Text)  # If stage = Lost
    competitor = Column(String)  # If lost to competitor
    next_follow_up = Column(DateTime)
    priority = Column(String, default="Medium")  # High, Medium, Low
    region = Column(String)
    
    # Purchase Order Management
    po_number = Column(String)  # Purchase Order Number
    po_date = Column(Date)  # Purchase Order Date
    po_value = Column(Float)  # Purchase Order Value
    po_received_date = Column(Date)  # Date when PO was received
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationship to activities and proposals
    activities = relationship("SalesActivity", back_populates="opportunity")
    proposals = relationship("Proposal", back_populates="opportunity")

class SalesActivity(Base):
    __tablename__ = "sales_activities"
    
    id = Column(Integer, primary_key=True, index=True)
    opportunity_id = Column(Integer, ForeignKey("opportunities.id"), nullable=False)
    activity_type = Column(String, nullable=False)  # Call, Email, Meeting, Proposal, Demo, Follow-up
    subject = Column(String, nullable=False)
    description = Column(Text)
    activity_date = Column(DateTime, nullable=False)
    duration_minutes = Column(Integer)
    outcome = Column(String)  # Positive, Neutral, Negative, No Response
    next_action = Column(Text)
    next_action_date = Column(DateTime)
    sales_person = Column(String, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationship
    opportunity = relationship("Opportunity", back_populates="activities")

class Proposal(Base):
    __tablename__ = "proposals"
    
    id = Column(Integer, primary_key=True, index=True)
    proposal_id = Column(String, unique=True, nullable=False)
    opportunity_id = Column(Integer, ForeignKey("opportunities.id"), nullable=False)
    proposal_title = Column(String, nullable=False)
    proposal_value = Column(Float, nullable=False)
    proposed_hours = Column(Float)
    proposed_timeline_weeks = Column(Integer)
    proposal_status = Column(String, default="Draft")  # Draft, Sent, Under Review, Accepted, Rejected, Revised
    sent_date = Column(Date)
    response_deadline = Column(Date)
    actual_response_date = Column(Date)
    proposal_file_path = Column(String)
    
    # Enhanced Document Tracking
    document_number = Column(String)  # Official document number for proposal
    document_version = Column(String, default="1.0")  # Version tracking
    submission_date = Column(Date)  # Date when proposal was officially submitted
    
    terms_conditions = Column(Text)
    payment_terms = Column(String)
    validity_days = Column(Integer, default=30)
    revision_count = Column(Integer, default=0)
    created_by = Column(String, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationship
    opportunity = relationship("Opportunity", back_populates="proposals")

class ConversionLog(Base):
    __tablename__ = "conversion_logs"
    
    id = Column(Integer, primary_key=True, index=True)
    opportunity_id = Column(Integer, ForeignKey("opportunities.id"), nullable=False)
    project_id = Column(String)  # Reference to created project
    conversion_date = Column(DateTime, server_default=func.now())
    converted_by = Column(String, nullable=False)
    conversion_type = Column(String, default="Automatic")  # Automatic, Manual
    original_value = Column(Float)
    final_project_value = Column(Float)
    variance_amount = Column(Float)
    variance_percentage = Column(Float)
    notes = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class SalesTarget(Base):
    __tablename__ = "sales_targets"
    
    id = Column(Integer, primary_key=True, index=True)
    sales_person = Column(String, nullable=False)
    target_period = Column(String, nullable=False)  # Q1-2025, 2025, Jan-2025
    revenue_target = Column(Float, nullable=False)
    deals_target = Column(Integer)
    activities_target = Column(Integer)
    conversion_rate_target = Column(Float)  # percentage
    actual_revenue = Column(Float, default=0.0)
    actual_deals = Column(Integer, default=0)
    actual_activities = Column(Integer, default=0)
    actual_conversion_rate = Column(Float, default=0.0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

class LeadSource(Base):
    __tablename__ = "lead_sources"
    
    id = Column(Integer, primary_key=True, index=True)
    source_name = Column(String, unique=True, nullable=False)
    source_type = Column(String, nullable=False)  # Digital, Traditional, Referral, Event
    cost_per_lead = Column(Float, default=0.0)
    conversion_rate = Column(Float, default=0.0)
    total_leads = Column(Integer, default=0)
    total_conversions = Column(Integer, default=0)
    total_revenue = Column(Float, default=0.0)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


class LookupValue(Base):
    __tablename__ = "lookup_values"
    
    id = Column(Integer, primary_key=True, index=True)
    category = Column(String(50), nullable=False, index=True)  # industry, vertical, stage, priority, source, etc.
    value = Column(String(100), nullable=False)
    display_name = Column(String(100))  # Optional: for different display text
    description = Column(Text)  # Optional: detailed description
    sort_order = Column(Integer, default=0)  # For custom ordering
    is_active = Column(Boolean, default=True)  # Enable/disable options
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


"""
Removed legacy workflows and bid approvals models to keep the sales module lean.
Existing tables (if any) will be left untouched in the database; ORM models are removed from code.
"""
