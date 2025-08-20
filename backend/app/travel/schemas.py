from pydantic import BaseModel
from typing import Optional
from datetime import date, datetime

class TravelRequestBase(BaseModel):
    request_id: str
    employee_id: str
    purpose: str
    destination: str
    departure_date: date
    return_date: date
    estimated_cost: float
    comments: Optional[str] = None

class TravelRequestCreate(TravelRequestBase):
    pass

class TravelRequestUpdate(BaseModel):
    purpose: Optional[str] = None
    destination: Optional[str] = None
    departure_date: Optional[date] = None
    return_date: Optional[date] = None
    estimated_cost: Optional[float] = None
    actual_cost: Optional[float] = None
    status: Optional[str] = None
    approved_by: Optional[str] = None
    approved_date: Optional[date] = None
    comments: Optional[str] = None

class TravelRequest(TravelRequestBase):
    id: int
    actual_cost: float
    status: str
    approved_by: Optional[str] = None
    approved_date: Optional[date] = None
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class TravelExpenseBase(BaseModel):
    travel_request_id: int
    expense_type: str
    description: str
    amount: float
    expense_date: date
    receipt_url: Optional[str] = None

class TravelExpenseCreate(TravelExpenseBase):
    pass

class TravelExpenseUpdate(BaseModel):
    expense_type: Optional[str] = None
    description: Optional[str] = None
    amount: Optional[float] = None
    expense_date: Optional[date] = None
    receipt_url: Optional[str] = None
    status: Optional[str] = None

class TravelExpense(TravelExpenseBase):
    id: int
    status: str
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True