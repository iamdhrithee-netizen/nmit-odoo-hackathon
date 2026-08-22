from decimal import Decimal

from pydantic import BaseModel, Field


class PayrollUpdate(BaseModel):
    basic_salary: Decimal = Field(ge=0)
    allowances: Decimal = Field(ge=0)
    deductions: Decimal = Field(ge=0)


class PayrollResponse(BaseModel):
    id: int
    employee_id: int
    basic_salary: Decimal
    allowances: Decimal
    deductions: Decimal
    net_salary: Decimal