from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.services.job_match_service import (
    JobMatchAnalysisError,
    JobMatchInvalidResponseError,
    JobMatchResumeMissingError,
    JobMatchService,
)
from app.services.matcher import MatcherJob, MatcherProfile
from app.services.resume_service import ResumeService

router = APIRouter(prefix="/job-match", tags=["Job Match"])


class UserProfileRequest(BaseModel):
    skills: list[str]
    years_of_experience: float
    highest_degree: str | None = None
    preferred_location: str | None = None
    employment_preference: str | None = None


class JobRequirementsRequest(BaseModel):
    required_skills: list[str] = []
    preferred_skills: list[str] = []
    min_experience_years: float | None = None
    required_degree: str | None = None
    location: str | None = None
    employment_type: str | None = None


class JobMatchRequest(BaseModel):
    profile: UserProfileRequest
    job: JobRequirementsRequest
    job_description: str


def _get_job_match_service(db: Session = Depends(get_db)) -> JobMatchService:
    resume_service = ResumeService(db)
    return JobMatchService(resume_service)


@router.post("/analyze")
def analyze_job_match(
    payload: JobMatchRequest,
    service: JobMatchService = Depends(_get_job_match_service),
) -> dict:
    profile = MatcherProfile(
        skills=payload.profile.skills,
        years_of_experience=payload.profile.years_of_experience,
        highest_degree=payload.profile.highest_degree,
        preferred_location=payload.profile.preferred_location,
        employment_preference=payload.profile.employment_preference,
    )

    job = MatcherJob(
        required_skills=payload.job.required_skills,
        preferred_skills=payload.job.preferred_skills,
        min_experience_years=payload.job.min_experience_years,
        required_degree=payload.job.required_degree,
        location=payload.job.location,
        employment_type=payload.job.employment_type,
    )

    try:
        result = service.analyze_match(profile, job, payload.job_description)
    except JobMatchResumeMissingError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)
        ) from exc
    except JobMatchInvalidResponseError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)
        ) from exc
    except JobMatchAnalysisError as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(exc)
        ) from exc

    return result