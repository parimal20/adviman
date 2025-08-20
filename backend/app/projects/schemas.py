from pydantic import BaseModel
from typing import Optional
from datetime import date, datetime

class ProjectBase(BaseModel):
    project_id: str
    name: str
    description: Optional[str] = None
    client_name: str
    start_date: date
    end_date: Optional[date] = None
    estimated_hours: Optional[float] = None
    budget: Optional[float] = None
    status: str = "Planning"
    priority: str = "Medium"
    project_manager: str

class ProjectCreate(ProjectBase):
    pass

class ProjectUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    client_name: Optional[str] = None
    end_date: Optional[date] = None
    estimated_hours: Optional[float] = None
    actual_hours: Optional[float] = None
    budget: Optional[float] = None
    spent_amount: Optional[float] = None
    status: Optional[str] = None
    priority: Optional[str] = None

class Project(ProjectBase):
    id: int
    actual_hours: float
    spent_amount: float
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class TaskBase(BaseModel):
    project_id: str
    task_name: str
    description: Optional[str] = None
    assigned_to: str
    estimated_hours: Optional[float] = None
    start_date: Optional[date] = None
    due_date: Optional[date] = None
    status: str = "Not Started"
    priority: str = "Medium"

class TaskCreate(TaskBase):
    pass

class TaskUpdate(BaseModel):
    task_name: Optional[str] = None
    description: Optional[str] = None
    assigned_to: Optional[str] = None
    estimated_hours: Optional[float] = None
    actual_hours: Optional[float] = None
    start_date: Optional[date] = None
    due_date: Optional[date] = None
    status: Optional[str] = None
    priority: Optional[str] = None

class Task(TaskBase):
    id: int
    actual_hours: float
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True