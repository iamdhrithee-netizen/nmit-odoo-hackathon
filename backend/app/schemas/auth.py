from typing import Literal

from pydantic import AliasPath, BaseModel, ConfigDict, Field, field_validator

Role = Literal["EMPLOYEE", "HR", "ADMIN"]


class SignupRequest(BaseModel):
    email: str
    password: str = Field(min_length=8, max_length=128)
    role: Role
    first_name: str = "New"
    last_name: str = "Employee"
    phone: str | None = None

    @field_validator("email")
    @classmethod
    def validate_email(cls, value: str) -> str:
        normalized = value.strip().lower()
        if "@" not in normalized or normalized.startswith("@") or normalized.endswith("@"):
            raise ValueError("A valid email address is required")
        return normalized


class LoginRequest(BaseModel):
    email: str
    password: str = Field(min_length=1, max_length=128)

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: str) -> str:
        return value.strip().lower()


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    employee_id: str = Field(validation_alias=AliasPath("employee", "employee_id"))
    email: str
    role: str


class SignupResponse(UserResponse):
    pass


class LoginResponse(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse
