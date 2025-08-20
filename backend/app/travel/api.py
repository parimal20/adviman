from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.core.auth import get_current_user
from . import crud, schemas

router = APIRouter(dependencies=[Depends(get_current_user)])

@router.post("/requests/", response_model=schemas.TravelRequest)
def create_travel_request(request: schemas.TravelRequestCreate, db: Session = Depends(get_db)):
    return crud.create_travel_request(db=db, request=request)

@router.get("/requests/", response_model=List[schemas.TravelRequest])
def read_travel_requests(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    requests = crud.get_travel_requests(db, skip=skip, limit=limit)
    return requests

@router.get("/requests/{request_id}", response_model=schemas.TravelRequest)
def read_travel_request(request_id: int, db: Session = Depends(get_db)):
    db_request = crud.get_travel_request(db, request_id=request_id)
    if db_request is None:
        raise HTTPException(status_code=404, detail="Travel request not found")
    return db_request

@router.put("/requests/{request_id}", response_model=schemas.TravelRequest)
def update_travel_request(request_id: int, request: schemas.TravelRequestUpdate, db: Session = Depends(get_db)):
    db_request = crud.update_travel_request(db, request_id=request_id, request=request)
    if db_request is None:
        raise HTTPException(status_code=404, detail="Travel request not found")
    return db_request

@router.post("/expenses/", response_model=schemas.TravelExpense)
def create_travel_expense(expense: schemas.TravelExpenseCreate, db: Session = Depends(get_db)):
    return crud.create_travel_expense(db=db, expense=expense)

@router.get("/expenses/request/{request_id}", response_model=List[schemas.TravelExpense])
def read_travel_expenses(request_id: int, db: Session = Depends(get_db)):
    expenses = crud.get_expenses_by_request(db, request_id=request_id)
    return expenses