from datetime import date as date_type, datetime

from pydantic import BaseModel, ConfigDict, Field


class AttendanceResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    date: date_type = Field(validation_alias="attendance_date", serialization_alias="date")
    check_in: datetime | None
    check_out: datetime | None
    status: str