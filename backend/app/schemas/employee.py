from datetime import date

from pydantic import AliasPath, BaseModel, ConfigDict, Field


class EmployeeUpdate(BaseModel):
    first_name: str | None = None
    last_name: str | None = None
    phone: str | None = None
    address: str | None = None
    job_title: str | None = None
    department: str | None = None
    profile_picture: str | None = None


class EmployeeCreate(BaseModel):
    email: str
    password: str = Field(min_length=8, max_length=128)
    first_name: str
    last_name: str
    phone: str | None = None
    address: str | None = None
    department: str
    designation: str
    joining_date: date


class EmployeeResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    employee_id: str
    first_name: str | None
    last_name: str | None
    email: str = Field(validation_alias=AliasPath("user", "email"))
    phone: str | None
    address: str | None
    job_title: str | None = Field(validation_alias="designation", serialization_alias="job_title")
    department: str | None
    joining_date: date | None
    profile_picture: str | None = Field(validation_alias="profile_picture_url", serialization_alias="profile_picture")