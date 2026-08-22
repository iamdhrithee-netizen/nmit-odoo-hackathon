from decimal import Decimal

from sqlalchemy import ForeignKey, Integer, Numeric, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class Payroll(Base):
    __tablename__ = "payroll"
    __table_args__ = (UniqueConstraint("employee_id", name="uq_payroll_employee"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    employee_id: Mapped[int] = mapped_column(ForeignKey("employees.id"), nullable=False)
    basic_salary: Mapped[Decimal] = mapped_column(Numeric, nullable=False)
    allowances: Mapped[Decimal] = mapped_column(Numeric, nullable=False)
    deductions: Mapped[Decimal] = mapped_column(Numeric, nullable=False)
    net_salary: Mapped[Decimal] = mapped_column(Numeric, nullable=False)
