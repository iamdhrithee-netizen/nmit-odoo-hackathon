from datetime import date

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.dependencies.auth import get_current_user, get_db, require_roles
from app.models.attendance import Attendance
from app.models.employee import Employee
from app.models.leave import LeaveRequest
from app.models.user import User

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


@router.get("/employee")
def employee_dashboard(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict:
    employee = db.scalar(select(Employee).where(Employee.user_id == current_user.id))
    if employee is None:
        raise HTTPException(status_code=404, detail="Employee profile not found")
    attendance_counts = dict(db.execute(
        select(Attendance.status, func.count()).where(Attendance.employee_id == employee.id).group_by(Attendance.status)
    ).all())
    pending_leave = db.scalar(select(func.count()).select_from(LeaveRequest).where(LeaveRequest.employee_id == employee.id, LeaveRequest.status == "PENDING")) or 0
    return {"employee_id": employee.id, "attendance": {status: attendance_counts.get(status, 0) for status in ("PRESENT", "ABSENT", "HALF_DAY", "LEAVE")}, "pending_leave": pending_leave}


@router.get("/admin")
def admin_dashboard(
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("HR", "ADMIN")),
) -> dict:
    today = date.today()
    total_employees = db.scalar(select(func.count()).select_from(Employee)) or 0
    present_today = db.scalar(select(func.count()).select_from(Attendance).where(Attendance.attendance_date == today, Attendance.status == "PRESENT")) or 0
    on_leave_today = db.scalar(select(func.count()).select_from(Attendance).where(Attendance.attendance_date == today, Attendance.status == "LEAVE")) or 0
    pending_leave = db.scalar(select(func.count()).select_from(LeaveRequest).where(LeaveRequest.status == "PENDING")) or 0
    return {"total_employees": total_employees, "present_today": present_today, "on_leave_today": on_leave_today, "pending_leave": pending_leave}
