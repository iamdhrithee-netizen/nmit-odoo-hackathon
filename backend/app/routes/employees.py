from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.dependencies.auth import get_current_user, get_db, require_roles
from app.models.employee import Employee
from app.models.user import User
from app.schemas.employee import EmployeeCreate, EmployeeResponse, EmployeeUpdate
from app.dependencies.auth import hash_password

router = APIRouter(prefix="/api/employees", tags=["employees"])


@router.post("", response_model=EmployeeResponse, status_code=status.HTTP_201_CREATED)
def create_employee(
    request: EmployeeCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("HR", "ADMIN")),
) -> Employee:
    if db.scalar(select(User).where(User.email == request.email.lower())) is not None:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email already registered")
    user = User(email=request.email.lower(), password_hash=hash_password(request.password), role="EMPLOYEE", email_verified=True)
    db.add(user)
    db.flush()
    employee = Employee(
        user_id=user.id,
        employee_id=_next_employee_id(db),
        first_name=request.first_name,
        last_name=request.last_name,
        phone=request.phone,
        address=request.address,
        department=request.department,
        designation=request.designation,
        joining_date=request.joining_date,
    )
    db.add(employee)
    db.commit()
    db.refresh(employee)
    return employee


@router.get("/me", response_model=EmployeeResponse)
def get_my_profile(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Employee:
    return _employee_for_user(db, current_user)


@router.patch("/me", response_model=EmployeeResponse)
def update_my_profile(
    updates: EmployeeUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Employee:
    employee = _employee_for_user(db, current_user)
    _apply_updates(employee, updates)
    db.commit()
    db.refresh(employee)
    return employee


@router.get("", response_model=list[EmployeeResponse])
def list_employees(
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("HR", "ADMIN")),
) -> list[Employee]:
    return list(db.scalars(select(Employee).order_by(Employee.id)).all())


@router.get("/{employee_id}", response_model=EmployeeResponse)
def get_employee(
    employee_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("HR", "ADMIN")),
) -> Employee:
    employee = db.get(Employee, employee_id)
    if employee is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Employee not found")
    return employee


@router.patch("/{employee_id}", response_model=EmployeeResponse)
def update_employee(
    employee_id: int,
    updates: EmployeeUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("HR", "ADMIN")),
) -> Employee:
    employee = db.get(Employee, employee_id)
    if employee is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Employee not found")
    _apply_updates(employee, updates)
    db.commit()
    db.refresh(employee)
    return employee


@router.delete("/{employee_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_employee(
    employee_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("HR", "ADMIN")),
) -> None:
    employee = db.get(Employee, employee_id)
    if employee is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Employee not found")
    db.delete(employee)
    db.commit()


def _employee_for_user(db: Session, user: User) -> Employee:
    employee = db.scalar(select(Employee).where(Employee.user_id == user.id))
    if employee is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Employee profile not found")
    return employee


def _apply_updates(employee: Employee, updates: EmployeeUpdate) -> None:
    for field, value in updates.model_dump(exclude_unset=True).items():
        field = {"job_title": "designation", "profile_picture": "profile_picture_url"}.get(field, field)
        setattr(employee, field, value)


def _next_employee_id(db: Session) -> str:
    existing_ids = db.scalars(select(Employee.employee_id)).all()
    numbers = [int(value[3:]) for value in existing_ids if value.startswith("EMP") and value[3:].isdigit()]
    return f"EMP{max(numbers, default=0) + 1:03d}"