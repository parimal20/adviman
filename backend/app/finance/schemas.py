from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import date, datetime

# Account Schemas
class AccountBase(BaseModel):
    account_name: str
    account_type: str
    account_code: str
    description: Optional[str] = None
    balance: float = 0.0
    is_active: bool = True

class AccountCreate(AccountBase):
    pass

class AccountUpdate(BaseModel):
    account_name: Optional[str] = None
    account_type: Optional[str] = None
    description: Optional[str] = None
    balance: Optional[float] = None
    is_active: Optional[bool] = None

class Account(AccountBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

# Transaction Schemas
class TransactionLineBase(BaseModel):
    account_id: int
    debit_amount: float = 0.0
    credit_amount: float = 0.0
    description: Optional[str] = None

class TransactionLineCreate(TransactionLineBase):
    pass

class TransactionLine(TransactionLineBase):
    id: int
    transaction_id: int

    class Config:
        from_attributes = True

class TransactionBase(BaseModel):
    transaction_id: str
    date: date
    description: str
    reference: Optional[str] = None
    total_amount: float
    status: str = "Posted"
    created_by: str

class TransactionCreate(TransactionBase):
    lines: List[TransactionLineCreate]

class TransactionUpdate(BaseModel):
    description: Optional[str] = None
    reference: Optional[str] = None
    status: Optional[str] = None

class Transaction(TransactionBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

# Invoice Schemas
class InvoiceBase(BaseModel):
    invoice_number: str
    customer_name: str
    customer_email: Optional[str] = None
    invoice_date: date
    due_date: date
    subtotal: float
    tax_amount: float = 0.0
    total_amount: float
    paid_amount: float = 0.0
    status: str = "Draft"
    notes: Optional[str] = None

class InvoiceCreate(InvoiceBase):
    pass

class InvoiceUpdate(BaseModel):
    customer_name: Optional[str] = None
    customer_email: Optional[str] = None
    due_date: Optional[date] = None
    subtotal: Optional[float] = None
    tax_amount: Optional[float] = None
    total_amount: Optional[float] = None
    paid_amount: Optional[float] = None
    status: Optional[str] = None
    notes: Optional[str] = None

class Invoice(InvoiceBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

# Expense Schemas
class ExpenseBase(BaseModel):
    expense_id: str
    employee_id: str
    category: str
    description: str
    amount: float
    expense_date: date
    receipt_url: Optional[str] = None

class ExpenseCreate(ExpenseBase):
    pass

class ExpenseUpdate(BaseModel):
    category: Optional[str] = None
    description: Optional[str] = None
    amount: Optional[float] = None
    expense_date: Optional[date] = None
    receipt_url: Optional[str] = None
    status: Optional[str] = None
    approved_by: Optional[str] = None
    approved_date: Optional[date] = None

class Expense(ExpenseBase):
    id: int
    status: str
    approved_by: Optional[str] = None
    approved_date: Optional[date] = None
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True