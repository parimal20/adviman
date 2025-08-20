from pydantic import BaseModel, EmailStr
try:
    # Pydantic v2
    from pydantic import field_validator
except Exception:
    # Fallback for pydantic v1
    field_validator = None  # type: ignore
from typing import List, Optional, Any
from datetime import datetime

class RoleBase(BaseModel):
    name: str
    permissions: List[str] = []

    if field_validator:
        # Pydantic v2 style validator to split comma-separated permissions strings
        @field_validator('permissions', mode='before')
        @classmethod
        def _split_permissions(cls, v):
            if isinstance(v, str):
                return [p.strip() for p in v.split(',') if p.strip()]
            return v

class RoleCreate(RoleBase):
    pass

class Role(RoleBase):
    id: int
    created_at: datetime
    class Config:
        from_attributes = True

class UserBase(BaseModel):
    username: str
    email: EmailStr
    full_name: str
    department: Optional[str] = ''
    manager_id: Optional[int] = None
    app_access: List[str] = []
    is_active: bool = True
    role_id: Optional[int] = None

    if field_validator:
        @field_validator('app_access', mode='before')
        @classmethod
        def _split_app_access(cls, v: Any):
            if v is None:
                return []
            if isinstance(v, str):
                return [p.strip() for p in v.split(',') if p.strip()]
            return v

class UserCreate(UserBase):
    password: str | None = None

class UserUpdate(BaseModel):
    email: Optional[EmailStr] = None
    full_name: Optional[str] = None
    department: Optional[str] = None
    manager_id: Optional[int] = None
    app_access: Optional[List[str]] = None
    is_active: Optional[bool] = None
    role_id: Optional[int] = None
    password: Optional[str] = None

class User(UserBase):
    id: int
    created_at: datetime
    role: Optional[Role] = None
    class Config:
        from_attributes = True
