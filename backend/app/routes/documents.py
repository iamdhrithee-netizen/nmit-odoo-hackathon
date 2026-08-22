from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.dependencies.auth import get_current_user, get_db, require_roles
from app.models.document import Document
from app.models.employee import Employee
from app.models.user import User
from app.schemas.document import DocumentCreate, DocumentResponse

router = APIRouter(prefix="/api/documents", tags=["documents"])


@router.get("/me", response_model=list[DocumentResponse])
def my_documents(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[Document]:
    employee = _employee_for_user(db, current_user)
    return list(db.scalars(select(Document).where(Document.employee_id == employee.id).order_by(Document.uploaded_at.desc())).all())


@router.post("/me", response_model=DocumentResponse, status_code=status.HTTP_201_CREATED)
def create_my_document(
    request: DocumentCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Document:
    employee = _employee_for_user(db, current_user)
    document = Document(employee_id=employee.id, **request.model_dump())
    db.add(document)
    db.commit()
    db.refresh(document)
    return document


@router.get("", response_model=list[DocumentResponse])
def all_documents(
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("HR", "ADMIN")),
) -> list[Document]:
    return list(db.scalars(select(Document).order_by(Document.uploaded_at.desc())).all())


def _employee_for_user(db: Session, user: User) -> Employee:
    employee = db.scalar(select(Employee).where(Employee.user_id == user.id))
    if employee is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Employee profile not found")
    return employee
