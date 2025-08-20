from sqlalchemy import Column, Integer, String, DateTime, Float, Text, Date, Boolean
from sqlalchemy.sql import func
from app.core.database import Base

class Project(Base):
    __tablename__ = "projects"
    
    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(String, unique=True, nullable=False)
    name = Column(String, nullable=False)
    description = Column(Text)
    client_name = Column(String, nullable=False)
    start_date = Column(Date, nullable=False)
    end_date = Column(Date)
    estimated_hours = Column(Float)
    actual_hours = Column(Float, default=0.0)
    budget = Column(Float)
    spent_amount = Column(Float, default=0.0)
    status = Column(String, default="Planning")  # Planning, Active, On Hold, Completed, Cancelled
    priority = Column(String, default="Medium")  # High, Medium, Low
    project_manager = Column(String, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

class Task(Base):
    __tablename__ = "tasks"
    
    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(String, nullable=False)
    task_name = Column(String, nullable=False)
    description = Column(Text)
    assigned_to = Column(String, nullable=False)
    estimated_hours = Column(Float)
    actual_hours = Column(Float, default=0.0)
    start_date = Column(Date)
    due_date = Column(Date)
    status = Column(String, default="Not Started")  # Not Started, In Progress, Completed, On Hold
    priority = Column(String, default="Medium")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())