import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field, HttpUrl


class ProfilePreferences(BaseModel):
    preferred_roles: list[str] | None = None
    preferred_locations: list[str] | None = None
    preferred_work_modes: list[str] | None = None
    preferred_job_types: list[str] | None = None
    skills: list[str] | None = None


class ProfileCreateRequest(BaseModel):
    full_name: str
    email: EmailStr
    phone: str | None = None
    total_experience_years: float | None = Field(default=None, ge=0)
    highest_degree: str | None = None
    preferences: ProfilePreferences | None = None
    expected_salary_min: int | None = Field(default=None, ge=0)
    expected_salary_max: int | None = Field(default=None, ge=0)
    notice_period_days: int | None = Field(default=None, ge=0)
    visa_required: bool = False
    remote_only: bool = False
    linkedin_url: HttpUrl | None = None
    github_url: HttpUrl | None = None
    portfolio_url: HttpUrl | None = None


class ProfileUpdateRequest(BaseModel):
    full_name: str | None = None
    email: EmailStr | None = None
    phone: str | None = None
    total_experience_years: float | None = Field(default=None, ge=0)
    highest_degree: str | None = None
    preferences: ProfilePreferences | None = None
    expected_salary_min: int | None = Field(default=None, ge=0)
    expected_salary_max: int | None = Field(default=None, ge=0)
    notice_period_days: int | None = Field(default=None, ge=0)
    visa_required: bool | None = None
    remote_only: bool | None = None
    linkedin_url: HttpUrl | None = None
    github_url: HttpUrl | None = None
    portfolio_url: HttpUrl | None = None


class ProfileResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    full_name: str
    email: EmailStr
    phone: str | None = None
    total_experience_years: float | None = None
    highest_degree: str | None = None
    preferences: ProfilePreferences
    expected_salary_min: int | None = None
    expected_salary_max: int | None = None
    notice_period_days: int | None = None
    visa_required: bool
    remote_only: bool
    linkedin_url: HttpUrl | None = None
    github_url: HttpUrl | None = None
    portfolio_url: HttpUrl | None = None
    created_at: datetime
    updated_at: datetime