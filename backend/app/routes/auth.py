from fastapi import APIRouter, Depends, HTTPException, status
from datetime import date

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.dependencies.auth import create_access_token, get_db, hash_password, verify_password
from app.models.employee import Employee
from app.models.user import User
from app.schemas.auth import LoginRequest, LoginResponse, SignupRequest, SignupResponse, UserResponse

router = APIRouter(prefix="/api/auth", tags=["authentication"])


@router.post("/signup", response_model=SignupResponse, status_code=status.HTTP_201_CREATED)
def signup(request: SignupRequest, db: Session = Depends(get_db)) -> User:
    if db.scalar(select(User).where(User.email == request.email)) is not None:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email already registered")

    employee_id = _next_employee_id(db)
    user = User(
        email=request.email,
        password_hash=hash_password(request.password),
        role=request.role,
        email_verified=True,
    )
    db.add(user)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email already registered")
    db.refresh(user)
    db.add(
        Employee(
            user_id=user.id,
            employee_id=employee_id,
            first_name=request.first_name,
            last_name=request.last_name,
            phone=request.phone,
            department="Unassigned",
            designation="Employee",
            joining_date=date.today(),
        )
    )
    db.commit()
    return user


@router.post("/login", response_model=LoginResponse)
def login(request: LoginRequest, db: Session = Depends(get_db)) -> dict:
    user = db.scalar(select(User).where(User.email == request.email))
    if user is None or not verify_password(request.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return {
        "access_token": create_access_token(user),
        "token_type": "bearer",
        "user": UserResponse.model_validate(user),
    }


def _next_employee_id(db: Session) -> str:
    existing_ids = db.scalars(select(Employee.employee_id)).all()
    numbers = [
        int(employee_id[3:])
        for employee_id in existing_ids
        if employee_id and employee_id.startswith("EMP") and employee_id[3:].isdigit()
    ]
    return f"EMP{max(numbers, default=0) + 1:03d}"
