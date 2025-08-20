from datetime import datetime, timedelta
from typing import Optional

from fastapi import APIRouter, HTTPException, status, Depends
from fastapi.security import OAuth2PasswordRequestForm, OAuth2PasswordBearer
from jose import JWTError, jwt
from pydantic import BaseModel

from app.core.config import settings
from passlib.context import CryptContext
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.core.database import get_db
from app.common import models as common_models
from app.common import crud as common_crud


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


router = APIRouter()

oauth2_scheme = OAuth2PasswordBearer(tokenUrl=f"{settings.API_V1_STR}/auth/login")

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt


def get_current_user(token: str = Depends(oauth2_scheme)) -> str:
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")
        return username
    except JWTError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")


def get_jwt_payload(token: str = Depends(oauth2_scheme)) -> dict:
    try:
        return jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
    except JWTError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")


def require_admin(payload: dict = Depends(get_jwt_payload)) -> None:
    perms = payload.get("perms") or []
    role = payload.get("role") or ""
    if (isinstance(perms, list) and ("*" in perms or "admin" in perms)) or role == "admin":
        return None
    raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin permissions required")


def require_permissions(*required: str):
    """Create a dependency that ensures the JWT contains at least one of the required permissions.

    Usage: Depends(require_permissions('sales:read')) or Depends(require_permissions('sales:write','sales:export'))
    Admins (role==admin or perms includes '*') automatically pass.
    """
    def _dep(payload: dict = Depends(get_jwt_payload)) -> None:
        perms = payload.get("perms") or []
        role = payload.get("role") or ""
        if role == "admin" or (isinstance(perms, list) and "*" in perms):
            return None
        if any(p in perms for p in required):
            return None
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Insufficient permissions")

    return _dep


@router.post("/login", response_model=Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    # 1) Env-admin fast path (kept as a bootstrap/fallback login)
    if form_data.username == settings.ADMIN_USERNAME and form_data.password == settings.ADMIN_PASSWORD:
        token = create_access_token({
            "sub": form_data.username,
            "role": "admin",
            "perms": ["*"],
        })
        return {"access_token": token, "token_type": "bearer"}

    # 2) DB-backed authentication
    # Enforce email-only login (except for the special env admin handled above)
    raw = (form_data.username or '').strip()
    if '@' not in raw:
        # Not an email; disallow to enforce policy
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email address is required for login")

    # Case-insensitive email match
    user = (
        db.query(common_models.User)
        .filter(func.lower(common_models.User.email) == func.lower(raw))
        .first()
    )
    if not user or not user.is_active:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")

    cred = (
        db.query(common_models.UserCredential)
        .filter(common_models.UserCredential.user_id == user.id)
        .first()
    )
    if not cred or not verify_password(form_data.password, cred.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")

    # Gather role and permissions for claims
    role_name = None
    perms_list = []
    if user.role:
        role_name = user.role.name
        if isinstance(user.role.permissions, str):
            perms_list = [p.strip() for p in user.role.permissions.split(',') if p.strip()]

    token = create_access_token({
        # sub = email to make it the canonical identity; also include username and full_name for convenience
        "sub": user.email,
        "uid": user.id,
        "role": role_name or "",
        "perms": perms_list,
        "email": user.email,
        "username": user.username,
        "full_name": user.full_name,
        "app_access": (user.app_access or '').split(',') if getattr(user, 'app_access', None) else [],
    })
    return {"access_token": token, "token_type": "bearer"}
