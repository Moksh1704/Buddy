import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict


class ResumeResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    original_filename: str
    file_size: int
    mime_type: str
    created_at: datetime
    updated_at: datetime
    is_active: bool


class ResumeUploadResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    success: bool
    message: str
    resume: ResumeResponse


class DeleteResumeResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    success: bool
    message: str


class ATSAnalysisResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    overall_score: int
    summary: str
    strengths: list[str]
    missing_keywords: list[str]
    weak_sections: list[str]
    strong_sections: list[str]
    improvements: list[str]
    estimated_score_after_improvements: int