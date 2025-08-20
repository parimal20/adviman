from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.core.auth import get_current_user
from . import crud, schemas

router = APIRouter(dependencies=[Depends(get_current_user)])

# Employee endpoints
@router.post("/employees/", response_model=schemas.Employee)
def create_employee(employee: schemas.EmployeeCreate, db: Session = Depends(get_db)):
    # Check if employee ID already exists
    db_employee = crud.get_employee_by_emp_id(db, employee.employee_id)
    if db_employee:
        raise HTTPException(status_code=400, detail="Employee ID already registered")
    return crud.create_employee(db=db, employee=employee)

@router.get("/employees/", response_model=List[schemas.Employee])
def read_employees(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    employees = crud.get_employees(db, skip=skip, limit=limit)
    return employees

@router.get("/employees/{employee_id}", response_model=schemas.Employee)
def read_employee(employee_id: int, db: Session = Depends(get_db)):
    db_employee = crud.get_employee(db, employee_id=employee_id)
    if db_employee is None:
        raise HTTPException(status_code=404, detail="Employee not found")
    return db_employee

@router.put("/employees/{employee_id}", response_model=schemas.Employee)
def update_employee(employee_id: int, employee: schemas.EmployeeUpdate, db: Session = Depends(get_db)):
    db_employee = crud.update_employee(db, employee_id=employee_id, employee=employee)
    if db_employee is None:
        raise HTTPException(status_code=404, detail="Employee not found")
    return db_employee

@router.delete("/employees/{employee_id}")
def delete_employee(employee_id: int, db: Session = Depends(get_db)):
    success = crud.delete_employee(db, employee_id=employee_id)
    if not success:
        raise HTTPException(status_code=404, detail="Employee not found")
    return {"message": "Employee deleted successfully"}

# Attendance endpoints
@router.post("/attendance/", response_model=schemas.Attendance)
def create_attendance(attendance: schemas.AttendanceCreate, db: Session = Depends(get_db)):
    return crud.create_attendance(db=db, attendance=attendance)

@router.get("/attendance/employee/{employee_id}", response_model=List[schemas.Attendance])
def read_employee_attendance(employee_id: str, skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    attendance = crud.get_attendance_by_employee(db, employee_id=employee_id, skip=skip, limit=limit)
    return attendance

@router.put("/attendance/{attendance_id}", response_model=schemas.Attendance)
def update_attendance(attendance_id: int, attendance: schemas.AttendanceUpdate, db: Session = Depends(get_db)):
    db_attendance = crud.update_attendance(db, attendance_id=attendance_id, attendance=attendance)
    if db_attendance is None:
        raise HTTPException(status_code=404, detail="Attendance record not found")
    return db_attendance

# Leave endpoints
@router.post("/leaves/", response_model=schemas.Leave)
def create_leave(leave: schemas.LeaveCreate, db: Session = Depends(get_db)):
    return crud.create_leave(db=db, leave=leave)

@router.get("/leaves/employee/{employee_id}", response_model=List[schemas.Leave])
def read_employee_leaves(employee_id: str, skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    leaves = crud.get_leaves_by_employee(db, employee_id=employee_id, skip=skip, limit=limit)
    return leaves

@router.get("/leaves/pending", response_model=List[schemas.Leave])
def read_pending_leaves(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    leaves = crud.get_pending_leaves(db, skip=skip, limit=limit)
    return leaves

@router.put("/leaves/{leave_id}", response_model=schemas.Leave)
def update_leave(leave_id: int, leave: schemas.LeaveUpdate, db: Session = Depends(get_db)):
    db_leave = crud.update_leave(db, leave_id=leave_id, leave=leave)
    if db_leave is None:
        raise HTTPException(status_code=404, detail="Leave request not found")
    return db_leave