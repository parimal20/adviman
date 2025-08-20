from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.core.auth import get_current_user, require_admin, verify_password, get_password_hash
from . import schemas, crud

router = APIRouter(dependencies=[Depends(get_current_user)])

@router.get('/users/', response_model=List[schemas.User])
def list_users(db: Session = Depends(get_db), _: None = Depends(require_admin)):
    return crud.get_users(db)

@router.post('/users/', response_model=schemas.User)
def create_user(user: schemas.UserCreate, db: Session = Depends(get_db), payload: dict = Depends(require_admin)):
    # For non-admin roles, require manager_id
    if user.role_id:
        role = db.query(crud.models.Role).filter(crud.models.Role.id == user.role_id).first()
        if role and role.name not in ('admin', 'manager') and user.manager_id is None:
            raise HTTPException(status_code=400, detail='manager_id is required for non-admin/non-manager roles')
    return crud.create_user(db, user)

@router.put('/users/{user_id}', response_model=schemas.User)
def update_user(user_id: int, user: schemas.UserUpdate, db: Session = Depends(get_db), _: None = Depends(require_admin)):
    # Enforce manager rule on update if role becomes/is non-admin/non-manager
    if user.role_id is not None:
        role = db.query(crud.models.Role).filter(crud.models.Role.id == user.role_id).first()
        if role and role.name not in ('admin', 'manager'):
            # If explicitly clearing manager (None) for non-admins, reject
            if 'manager_id' in user.model_fields_set and user.manager_id is None:  # type: ignore[attr-defined]
                raise HTTPException(status_code=400, detail='manager_id is required for non-admin/non-manager roles')
    u = crud.update_user(db, user_id, user)
    if not u:
        raise HTTPException(status_code=404, detail='User not found')
    return u

@router.delete('/users/{user_id}')
def delete_user(user_id: int, db: Session = Depends(get_db), _: None = Depends(require_admin)):
    ok = crud.delete_user(db, user_id)
    if not ok:
        raise HTTPException(status_code=404, detail='User not found')
    return {'message': 'deleted'}

# Admin-only: reset password for a user
@router.post('/users/{user_id}/reset-password')
def reset_password(user_id: int, payload: dict, db: Session = Depends(get_db), _: None = Depends(require_admin)):
    new_password = payload.get('password') if isinstance(payload, dict) else None
    if not new_password:
        raise HTTPException(status_code=400, detail='Password is required')
    u = crud.update_user(db, user_id, schemas.UserUpdate(password=new_password))
    if not u:
        raise HTTPException(status_code=404, detail='User not found')
    return {'message': 'password updated'}

@router.get('/roles/', response_model=List[schemas.Role])
def list_roles(db: Session = Depends(get_db), _: None = Depends(require_admin)):
    return crud.get_roles(db)

@router.post('/roles/', response_model=schemas.Role)
def create_role(role: schemas.RoleCreate, db: Session = Depends(get_db), _: None = Depends(require_admin)):
    return crud.create_role(db, role)

@router.put('/roles/{role_id}', response_model=schemas.Role)
def update_role(role_id: int, role: schemas.RoleCreate, db: Session = Depends(get_db), _: None = Depends(require_admin)):
    r = crud.update_role(db, role_id, role)
    if not r:
        raise HTTPException(status_code=404, detail='Role not found')
    return r

@router.delete('/roles/{role_id}')
def delete_role(role_id: int, db: Session = Depends(get_db), _: None = Depends(require_admin)):
    ok = crud.delete_role(db, role_id)
    if not ok:
        raise HTTPException(status_code=404, detail='Role not found')
    return {'message': 'deleted'}

# Self-service: change own password (requires current password)
@router.post('/users/change-password')
def change_password(payload: dict, db: Session = Depends(get_db), username: str = Depends(get_current_user)):
    current_password = payload.get('current_password') if isinstance(payload, dict) else None
    new_password = payload.get('new_password') if isinstance(payload, dict) else None
    if not current_password or not new_password:
        raise HTTPException(status_code=400, detail='current_password and new_password are required')
    user = crud.get_user_by_username(db, username)
    if not user:
        raise HTTPException(status_code=404, detail='User not found')
    cred = db.query(crud.models.UserCredential).filter(crud.models.UserCredential.user_id == user.id).first()
    if not cred or not verify_password(current_password, cred.password_hash):
        raise HTTPException(status_code=400, detail='Current password is incorrect')
    cred.password_hash = get_password_hash(new_password)
    db.commit()
    return { 'message': 'password changed' }
