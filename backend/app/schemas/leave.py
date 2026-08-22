from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

LeaveType = Literal["PAID", "SICK", "UNPAID"]
LeaveStatus = Literal["PENDING", "APPROVED", "REJECTED"]


class LeaveRequestCreate(BaseModel):
    leave_type: LeaveType
    start_date: date
    end_date: date
    remarks: str | None = None

    @field_validator("end_date")
    @classmethod
    def validate_date_range(cls, value: date, info) -> date:
        start_date = info.data.get("start_date")
        if start_date is not None and value < start_date:
            raise ValueError("start_date must be on or before end_date")
        return value


class LeaveReview(BaseModel):
    admin_comment: str | None = Field(default=None)


class LeaveResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    employee_id: int
    leave_type: LeaveType
    start_date: date
    end_date: date
    remarks: str | None = Field(validation_alias="reason", serialization_alias="remarks")
    status: LeaveStatus
    admin_comment: str | None = Field(validation_alias="review_comment", serialization_alias="admin_comment")
    created_at: datetime
    updated_at: datetime