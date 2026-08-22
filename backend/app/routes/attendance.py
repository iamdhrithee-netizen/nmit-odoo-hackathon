from datetime import date, datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.dependencies.auth import get_current_user, get_db, require_roles
from app.models.attendance import Attendance
from app.models.employee import Employee
from app.models.user import User
from app.schemas.attendance import AttendanceResponse

router = APIRouter(prefix="/api/attendance", tags=["attendance"])


@router.post("/check-in", response_model=AttendanceResponse, status_code=status.HTTP_201_CREATED)
def check_in(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Attendance:
    employee = _employee_for_user(db, current_user)
    today = date.today()
    existing = _attendance_for_date(db, employee.id, today)
    if existing is not None:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Already checked in today")

    attendance = Attendance(
        employee_id=employee.id,
        attendance_date=today,
        check_in=datetime.now(),
        status="PRESENT",
    )
    db.add(attendance)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Already checked in today")
    db.refresh(attendance)
    return attendance


@router.post("/check-out", response_model=AttendanceResponse)
def check_out(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Attendance:
    employee = _employee_for_user(db, current_user)
    attendance = _attendance_for_date(db, employee.id, date.today())
    if attendance is None or attendance.check_in is None:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No check-in found for today")
    if attendance.check_out is not None:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Already checked out today")

    attendance.check_out = datetime.now()
    db.commit()
    db.refresh(attendance)
    return attendance


@router.get("/me", response_model=list[AttendanceResponse])
def get_my_attendance(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[Attendance]:
    employee = _employee_for_user(db, current_user)
    return list(
        db.scalars(
            select(Attendance)
            .where(Attendance.employee_id == employee.id)
            .order_by(Attendance.attendance_date.desc())
        ).all()
    )


@router.get("/me/today", response_model=AttendanceResponse | None)
def get_my_attendance_today(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Attendance | None:
    employee = _employee_for_user(db, current_user)
    return _attendance_for_date(db, employee.id, date.today())


@router.get("/me/week", response_model=list[AttendanceResponse])
def get_my_attendance_week(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[Attendance]:
    employee = _employee_for_user(db, current_user)
    week_start = date.today() - timedelta(days=date.today().weekday())
    week_end = week_start + timedelta(days=6)
    return list(
        db.scalars(
            select(Attendance)
            .where(
                Attendance.employee_id == employee.id,
                Attendance.attendance_date >= week_start,
                Attendance.attendance_date <= week_end,
            )
            .order_by(Attendance.attendance_date)
        ).all()
    )


@router.get("", response_model=list[AttendanceResponse])
def list_attendance(
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("HR", "ADMIN")),
) -> list[Attendance]:
    return list(db.scalars(select(Attendance).order_by(Attendance.attendance_date.desc())).all())


def _employee_for_user(db: Session, user: User) -> Employee:
    employee = db.scalar(select(Employee).where(Employee.user_id == user.id))
    if employee is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Employee profile not found")
    return employee


def _attendance_for_date(db: Session, employee_id: int, attendance_date: date) -> Attendance | None:
    return db.scalar(
        select(Attendance).where(
            Attendance.employee_id == employee_id,
            Attendance.attendance_date == attendance_date,
        )
    )