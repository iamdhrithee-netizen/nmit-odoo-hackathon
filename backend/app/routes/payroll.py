from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.dependencies.auth import get_current_user, get_db, require_roles
from app.models.employee import Employee
from app.models.payroll import Payroll
from app.models.user import User
from app.schemas.payroll import PayrollResponse, PayrollUpdate

router = APIRouter(prefix="/api/payroll", tags=["payroll"])


@router.get("/me", response_model=PayrollResponse)
def get_my_payroll(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Payroll:
    employee = _employee_for_user(db, current_user)
    return _payroll_for_employee(db, employee.id)


@router.get("/me/history", response_model=list[PayrollResponse])
def get_my_payroll_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[Payroll]:
    employee = _employee_for_user(db, current_user)
    return list(db.scalars(select(Payroll).where(Payroll.employee_id == employee.id).order_by(Payroll.year.desc(), Payroll.month.desc())).all())


@router.get("", response_model=list[PayrollResponse])
def list_payroll(
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("HR", "ADMIN")),
) -> list[Payroll]:
    return list(db.scalars(select(Payroll).order_by(Payroll.id)).all())


@router.patch("/{employee_id}", response_model=PayrollResponse)
def update_payroll(
    employee_id: int,
    updates: PayrollUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("HR", "ADMIN")),
) -> Payroll:
    if db.get(Employee, employee_id) is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Employee not found")

    payroll = db.scalar(select(Payroll).where(Payroll.employee_id == employee_id))
    if payroll is None:
        payroll = Payroll(employee_id=employee_id, month=1, year=2026)
        db.add(payroll)

    payroll.basic_salary = updates.basic_salary
    payroll.allowances = updates.allowances
    payroll.deductions = updates.deductions
    db.commit()
    db.refresh(payroll)
    return payroll


def _employee_for_user(db: Session, user: User) -> Employee:
    employee = db.scalar(select(Employee).where(Employee.user_id == user.id))
    if employee is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Employee profile not found")
    return employee


def _payroll_for_employee(db: Session, employee_id: int) -> Payroll:
    payroll = db.scalar(select(Payroll).where(Payroll.employee_id == employee_id))
    if payroll is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Payroll record not found")
    return payroll