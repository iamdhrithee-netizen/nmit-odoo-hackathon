from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.dependencies.auth import get_current_user, get_db, require_roles
from app.models.employee import Employee
from app.models.leave import LeaveRequest
from app.models.user import User
from app.schemas.leave import LeaveRequestCreate, LeaveResponse, LeaveReview

router = APIRouter(prefix="/api/leave", tags=["leave"])


@router.get("/me/balance")
def get_my_leave_balance(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict:
    employee = _employee_for_user(db, current_user)
    approved = db.execute(select(LeaveRequest.start_date, LeaveRequest.end_date).where(LeaveRequest.employee_id == employee.id, LeaveRequest.status == "APPROVED")).all()
    used = sum((end - start).days + 1 for start, end in approved)
    return {"total": 24, "used": used, "remaining": max(0, 24 - used)}


@router.post("", response_model=LeaveResponse, status_code=status.HTTP_201_CREATED)
def submit_leave(
    request: LeaveRequestCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> LeaveRequest:
    employee = _employee_for_user(db, current_user)
    leave_request = LeaveRequest(
        employee_id=employee.id,
        leave_type=request.leave_type,
        start_date=request.start_date,
        end_date=request.end_date,
        reason=request.remarks,
        status="PENDING",
    )
    db.add(leave_request)
    db.commit()
    db.refresh(leave_request)
    return leave_request


@router.get("/me", response_model=list[LeaveResponse])
def get_my_leave(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[LeaveRequest]:
    employee = _employee_for_user(db, current_user)
    return list(
        db.scalars(
            select(LeaveRequest)
            .where(LeaveRequest.employee_id == employee.id)
            .order_by(LeaveRequest.created_at.desc())
        ).all()
    )


@router.get("", response_model=list[LeaveResponse])
def list_leave(
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("HR", "ADMIN")),
) -> list[LeaveRequest]:
    return list(db.scalars(select(LeaveRequest).order_by(LeaveRequest.created_at.desc())).all())


@router.patch("/{leave_id}/approve", response_model=LeaveResponse)
def approve_leave(
    leave_id: int,
    review: LeaveReview | None = None,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("HR", "ADMIN")),
) -> LeaveRequest:
    return _review_leave(db, leave_id, "APPROVED", review)


@router.patch("/{leave_id}/reject", response_model=LeaveResponse)
def reject_leave(
    leave_id: int,
    review: LeaveReview | None = None,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("HR", "ADMIN")),
) -> LeaveRequest:
    return _review_leave(db, leave_id, "REJECTED", review)


def _employee_for_user(db: Session, user: User) -> Employee:
    employee = db.scalar(select(Employee).where(Employee.user_id == user.id))
    if employee is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Employee profile not found")
    return employee


def _review_leave(
    db: Session,
    leave_id: int,
    decision: str,
    review: LeaveReview | None,
) -> LeaveRequest:
    leave_request = db.get(LeaveRequest, leave_id)
    if leave_request is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Leave request not found")
    if leave_request.status != "PENDING":
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Leave request already reviewed")

    leave_request.status = decision
    leave_request.review_comment = review.admin_comment if review else None
    leave_request.updated_at = datetime.now()
    db.commit()
    db.refresh(leave_request)
    return leave_request