from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import func
from . import models, schemas

# Roles

def get_roles(db: Session) -> List[models.Role]:
    return db.query(models.Role).all()

def create_role(db: Session, role: schemas.RoleCreate) -> models.Role:
    db_role = models.Role(name=role.name, permissions=','.join(role.permissions))
    db.add(db_role)
    db.commit()
    db.refresh(db_role)
    return db_role

def update_role(db: Session, role_id: int, role: schemas.RoleCreate) -> Optional[models.Role]:
    db_role = db.query(models.Role).filter(models.Role.id == role_id).first()
    if not db_role:
        return None
    db_role.name = role.name
    db_role.permissions = ','.join(role.permissions)
    db.commit()
    db.refresh(db_role)
    return db_role

def delete_role(db: Session, role_id: int) -> bool:
    db_role = db.query(models.Role).filter(models.Role.id == role_id).first()
    if not db_role:
        return False
    db.delete(db_role)
    db.commit()
    return True

# Users

def get_users(db: Session) -> List[models.User]:
    return db.query(models.User).all()

def get_user(db: Session, user_id: int) -> Optional[models.User]:
    return db.query(models.User).filter(models.User.id == user_id).first()

def get_user_by_username(db: Session, username: str) -> Optional[models.User]:
    return (
        db.query(models.User)
        .filter(func.lower(models.User.username) == func.lower(username))
        .first()
    )

def get_user_by_email(db: Session, email: str) -> Optional[models.User]:
    return (
        db.query(models.User)
        .filter(func.lower(models.User.email) == func.lower(email))
        .first()
    )

def create_user(db: Session, user: schemas.UserCreate) -> models.User:
    db_user = models.User(
        username=user.username,
        email=user.email,
        full_name=user.full_name,
        department=user.department or '',
    manager_id=user.manager_id,
    app_access=','.join(user.app_access or []),
        is_active=user.is_active,
        role_id=user.role_id,
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    # set password if provided
    if getattr(user, 'password', None):
        from app.core.auth import get_password_hash
        if user.password:  # ignore empty strings
            cred = models.UserCredential(user_id=db_user.id, password_hash=get_password_hash(user.password))  # type: ignore[arg-type]
            db.add(cred)
            db.commit()
    return db_user

def update_user(db: Session, user_id: int, update: schemas.UserUpdate) -> Optional[models.User]:
    db_user = get_user(db, user_id)
    if not db_user:
        return None
    data = update.model_dump(exclude_unset=True)
    for k, v in data.items():
        if k == 'password':
            from app.core.auth import get_password_hash
            if v:
                cred = db.query(models.UserCredential).filter(models.UserCredential.user_id == db_user.id).first()
                if cred:
                    cred.password_hash = get_password_hash(v)  # type: ignore[arg-type]
                else:
                    cred = models.UserCredential(user_id=db_user.id, password_hash=get_password_hash(v))  # type: ignore[arg-type]
                    db.add(cred)
        else:
            if k == 'app_access' and isinstance(v, list):
                setattr(db_user, 'app_access', ','.join(v))
            else:
                setattr(db_user, k, v)
    db.commit()
    db.refresh(db_user)
    return db_user

def delete_user(db: Session, user_id: int) -> bool:
    db_user = get_user(db, user_id)
    if not db_user:
        return False
    # delete credentials if exist
    cred = db.query(models.UserCredential).filter(models.UserCredential.user_id == db_user.id).first()
    if cred:
        db.delete(cred)
    db.delete(db_user)
    db.commit()
    return True
