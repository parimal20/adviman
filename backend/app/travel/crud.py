from sqlalchemy.orm import Session
from typing import List, Optional
from . import models, schemas

def get_travel_request(db: Session, request_id: int) -> Optional[models.TravelRequest]:
    return db.query(models.TravelRequest).filter(models.TravelRequest.id == request_id).first()

def get_travel_requests(db: Session, skip: int = 0, limit: int = 100) -> List[models.TravelRequest]:
    return db.query(models.TravelRequest).offset(skip).limit(limit).all()

def create_travel_request(db: Session, request: schemas.TravelRequestCreate) -> models.TravelRequest:
    db_request = models.TravelRequest(**request.model_dump())
    db.add(db_request)
    db.commit()
    db.refresh(db_request)
    return db_request

def update_travel_request(db: Session, request_id: int, request: schemas.TravelRequestUpdate) -> Optional[models.TravelRequest]:
    db_request = get_travel_request(db, request_id)
    if db_request:
        update_data = request.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_request, field, value)
        db.commit()
        db.refresh(db_request)
    return db_request

def get_travel_expense(db: Session, expense_id: int) -> Optional[models.TravelExpense]:
    return db.query(models.TravelExpense).filter(models.TravelExpense.id == expense_id).first()

def get_expenses_by_request(db: Session, request_id: int) -> List[models.TravelExpense]:
    return db.query(models.TravelExpense).filter(models.TravelExpense.travel_request_id == request_id).all()

def create_travel_expense(db: Session, expense: schemas.TravelExpenseCreate) -> models.TravelExpense:
    db_expense = models.TravelExpense(**expense.model_dump())
    db.add(db_expense)
    db.commit()
    db.refresh(db_expense)
    return db_expense