from sqlalchemy.orm import Session
from typing import List, Optional
from . import models, schemas
from datetime import date

# Employee CRUD operations
def get_employee(db: Session, employee_id: int) -> Optional[models.Employee]:
    return db.query(models.Employee).filter(models.Employee.id == employee_id).first()

def get_employee_by_emp_id(db: Session, emp_id: str) -> Optional[models.Employee]:
    return db.query(models.Employee).filter(models.Employee.employee_id == emp_id).first()

def get_employees(db: Session, skip: int = 0, limit: int = 100) -> List[models.Employee]:
    return db.query(models.Employee).offset(skip).limit(limit).all()

def create_employee(db: Session, employee: schemas.EmployeeCreate) -> models.Employee:
    db_employee = models.Employee(**employee.model_dump())
    db.add(db_employee)
    db.commit()
    db.refresh(db_employee)
    return db_employee

def update_employee(db: Session, employee_id: int, employee: schemas.EmployeeUpdate) -> Optional[models.Employee]:
    db_employee = get_employee(db, employee_id)
    if db_employee:
        update_data = employee.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_employee, field, value)
        db.commit()
        db.refresh(db_employee)
    return db_employee

def delete_employee(db: Session, employee_id: int) -> bool:
    db_employee = get_employee(db, employee_id)
    if db_employee:
        db.delete(db_employee)
        db.commit()
        return True
    return False

# Attendance CRUD operations
def get_attendance(db: Session, attendance_id: int) -> Optional[models.Attendance]:
    return db.query(models.Attendance).filter(models.Attendance.id == attendance_id).first()

def get_attendance_by_employee(db: Session, employee_id: str, skip: int = 0, limit: int = 100) -> List[models.Attendance]:
    return db.query(models.Attendance).filter(models.Attendance.employee_id == employee_id).offset(skip).limit(limit).all()

def get_attendance_by_date(db: Session, date: date, skip: int = 0, limit: int = 100) -> List[models.Attendance]:
    return db.query(models.Attendance).filter(models.Attendance.date == date).offset(skip).limit(limit).all()

def create_attendance(db: Session, attendance: schemas.AttendanceCreate) -> models.Attendance:
    db_attendance = models.Attendance(**attendance.model_dump())
    db.add(db_attendance)
    db.commit()
    db.refresh(db_attendance)
    return db_attendance

def update_attendance(db: Session, attendance_id: int, attendance: schemas.AttendanceUpdate) -> Optional[models.Attendance]:
    db_attendance = get_attendance(db, attendance_id)
    if db_attendance:
        update_data = attendance.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_attendance, field, value)
        db.commit()
        db.refresh(db_attendance)
    return db_attendance

# Leave CRUD operations
def get_leave(db: Session, leave_id: int) -> Optional[models.Leave]:
    return db.query(models.Leave).filter(models.Leave.id == leave_id).first()

def get_leaves_by_employee(db: Session, employee_id: str, skip: int = 0, limit: int = 100) -> List[models.Leave]:
    return db.query(models.Leave).filter(models.Leave.employee_id == employee_id).offset(skip).limit(limit).all()

def get_pending_leaves(db: Session, skip: int = 0, limit: int = 100) -> List[models.Leave]:
    return db.query(models.Leave).filter(models.Leave.status == "Pending").offset(skip).limit(limit).all()

def create_leave(db: Session, leave: schemas.LeaveCreate) -> models.Leave:
    db_leave = models.Leave(**leave.model_dump())
    db.add(db_leave)
    db.commit()
    db.refresh(db_leave)
    return db_leave

def update_leave(db: Session, leave_id: int, leave: schemas.LeaveUpdate) -> Optional[models.Leave]:
    db_leave = get_leave(db, leave_id)
    if db_leave:
        update_data = leave.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_leave, field, value)
        db.commit()
        db.refresh(db_leave)
    return db_leave