from sqlalchemy import Column, Integer, String, DateTime, Float, Text, Date, Boolean
from sqlalchemy.sql import func
from app.core.database import Base

class TravelRequest(Base):
    __tablename__ = "travel_requests"
    
    id = Column(Integer, primary_key=True, index=True)
    request_id = Column(String, unique=True, nullable=False)
    employee_id = Column(String, nullable=False)
    purpose = Column(String, nullable=False)
    destination = Column(String, nullable=False)
    departure_date = Column(Date, nullable=False)
    return_date = Column(Date, nullable=False)
    estimated_cost = Column(Float, nullable=False)
    actual_cost = Column(Float, default=0.0)
    status = Column(String, default="Pending")  # Pending, Approved, Rejected, Completed
    approved_by = Column(String)
    approved_date = Column(Date)
    comments = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

class TravelExpense(Base):
    __tablename__ = "travel_expenses"
    
    id = Column(Integer, primary_key=True, index=True)
    travel_request_id = Column(Integer, nullable=False)
    expense_type = Column(String, nullable=False)  # Transportation, Accommodation, Meals, etc.
    description = Column(Text, nullable=False)
    amount = Column(Float, nullable=False)
    expense_date = Column(Date, nullable=False)
    receipt_url = Column(String)
    status = Column(String, default="Pending")  # Pending, Approved, Rejected
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())