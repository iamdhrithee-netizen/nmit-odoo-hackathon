from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field


class PayrollUpdate(BaseModel):
    basic_salary: Decimal = Field(ge=0)
    allowances: Decimal = Field(ge=0)
    deductions: Decimal = Field(ge=0)


class PayrollResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    employee_id: int
    month: int
    year: int
    basic_salary: Decimal
    allowances: Decimal
    deductions: Decimal
    net_salary: Decimal