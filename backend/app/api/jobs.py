import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.discovery_run import DiscoveryRun
from app.models.job import Job
from app.models.resume import Resume
from app.services.job_discovery_service import JobDiscoveryError, JobDiscoveryService
from app.services.jobs_service import JobCreationError, JobNotFoundError, JobsService
from app.services.profile_service import ProfileService
from app.services.providers.provider_registry import provider_registry

router = APIRouter(prefix="/jobs", tags=["Jobs"])


class JobCreateRequest(BaseModel):
    title: str
    company: str
    location: str | None = None
    description: str | None = None
    url: str | None = None
    source: str | None = None


class JobFromUrlRequest(BaseModel):
    url: str
    source: str = "manual"


class DiscoverJobsRequest(BaseModel):
    refresh: bool = False
    search_keywords: list[str] = []
    preferred_locations: list[str] = []
    work_modes: list[str] = []
    job_types: list[str] = []


def _extract_skills_from_text(text: str | None) -> list[str]:
    if not text:
        return ["Python", "FastAPI", "PostgreSQL", "REST APIs"]
    known = [
        "python", "fastapi", "react", "react native", "typescript", "javascript",
        "postgresql", "mongodb", "docker", "rag", "faiss", "rest apis", "rest api",
        "linux", "git", "aws", "llms", "data processing", "java", "sql"
    ]
    lowered = text.lower()
    found = [k.title() if k not in ["rag", "faiss", "llms", "sql", "aws"] else k.upper() for k in known if k in lowered]
    return found or ["Python", "FastAPI", "PostgreSQL", "REST APIs"]


def _job_to_dict(job: Job) -> dict:
    skills = _extract_skills_from_text(f"{job.title} {job.description or ''}")
    return {
        "id": str(job.id),
        "title": job.title,
        "company": job.company,
        "location": job.location,
        "description": job.description,
        "url": job.url,
        "source": job.source,
        "is_live": bool(getattr(job, "is_live", False)),
        "experience_min": getattr(job, "experience_min", None),
        "experience_max": getattr(job, "experience_max", None),
        "salary_min": getattr(job, "salary_min", None),
        "salary_max": getattr(job, "salary_max", None),
        "employment_type": getattr(job, "employment_type", "Full-time"),
        "skills": skills,
        "posted_at": job.posted_at,
        "created_at": job.created_at,
        "updated_at": job.updated_at,
    }


def _discovered_job_to_dict(job: Job) -> dict:
    skills = _extract_skills_from_text(f"{job.title} {job.description or ''}")
    return {
        "id": str(job.id),
        "title": job.title,
        "company": job.company,
        "location": job.location,
        "description": job.description,
        "url": job.url,
        "source": job.source,
        "is_live": bool(getattr(job, "is_live", False)),
        "experience_min": getattr(job, "experience_min", None),
        "experience_max": getattr(job, "experience_max", None),
        "salary_min": getattr(job, "salary_min", None),
        "salary_max": getattr(job, "salary_max", None),
        "employment_type": getattr(job, "employment_type", "Full-time"),
        "provider": job.provider,
        "match_score": job.match_score,
        "recommendation_reason": job.recommendation_reason,
        "discovery_run_id": str(job.discovery_run_id) if job.discovery_run_id else None,
        "skills": skills,
        "posted_at": job.posted_at,
        "created_at": job.created_at,
        "updated_at": job.updated_at,
    }


def _get_job_discovery_service(db: Session = Depends(get_db)) -> JobDiscoveryService:
    profile_service = ProfileService(db)
    return JobDiscoveryService(db, profile_service)


def _get_latest_discovery_run(db: Session) -> DiscoveryRun | None:
    statement = (
        select(DiscoveryRun)
        .where(DiscoveryRun.status == "completed")
        .order_by(DiscoveryRun.started_at.desc())
        .limit(1)
    )
    run = db.execute(statement).scalar_one_or_none()
    if run is None:
        statement_any = (
            select(DiscoveryRun)
            .order_by(DiscoveryRun.started_at.desc())
            .limit(1)
        )
        run = db.execute(statement_any).scalar_one_or_none()
    return run


@router.post("/", status_code=status.HTTP_201_CREATED)
def create_job(payload: JobCreateRequest, db: Session = Depends(get_db)) -> dict:
    service = JobsService(db)
    try:
        job = service.create_job(
            title=payload.title,
            company=payload.company,
            location=payload.location,
            description=payload.description,
            url=payload.url,
            source=payload.source,
        )
    except JobCreationError as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(exc)
        ) from exc

    return _job_to_dict(job)


@router.post("/from-url", status_code=status.HTTP_201_CREATED)
def create_job_from_url(payload: JobFromUrlRequest, db: Session = Depends(get_db)) -> dict:
    service = JobsService(db)
    try:
        job = service.create_job_from_url(url=payload.url, source=payload.source)
    except JobCreationError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)
        ) from exc

    return _job_to_dict(job)


@router.get("/")
def list_jobs(
    limit: int = 50, offset: int = 0, db: Session = Depends(get_db)
) -> list[dict]:
    service = JobsService(db)
    jobs = service.list_jobs(limit=limit, offset=offset)
    return [_job_to_dict(job) for job in jobs]


@router.get("/recommended")
def get_recommended_jobs(
    limit: int = 250,
    offset: int = 0,
    minimum_match: float | None = None,
    location: str | None = None,
    source: str | None = None,
    db: Session = Depends(get_db),
) -> list[dict]:
    latest_run = _get_latest_discovery_run(db)
    if latest_run is not None:
        statement = select(Job).where(Job.discovery_run_id == latest_run.id)

        if minimum_match is not None:
            statement = statement.where(Job.match_score >= minimum_match)
        if location is not None:
            statement = statement.where(Job.location.ilike(f"%{location}%"))
        if source is not None:
            statement = statement.where(Job.source == source)

        statement = (
            statement.order_by(Job.is_live.desc().nullslast(), Job.match_score.desc().nullslast())
            .limit(limit)
            .offset(offset)
        )

        jobs = list(db.execute(statement).scalars().all())
        if jobs and len(jobs) >= 20:
            return [_discovered_job_to_dict(job) for job in jobs]

    # Fallback to general ranked jobs across all runs
    fallback_statement = select(Job)
    if minimum_match is not None:
        fallback_statement = fallback_statement.where(Job.match_score >= minimum_match)
    if location is not None:
        fallback_statement = fallback_statement.where(Job.location.ilike(f"%{location}%"))
    if source is not None:
        fallback_statement = fallback_statement.where(Job.source == source)

    fallback_statement = (
        fallback_statement.order_by(
            Job.is_live.desc().nullslast(),
            Job.match_score.desc().nullslast(),
            Job.created_at.desc(),
        )
        .limit(limit)
        .offset(offset)
    )
    fallback_jobs = list(db.execute(fallback_statement).scalars().all())
    return [_discovered_job_to_dict(job) for job in fallback_jobs]


@router.get("/stats")
def get_job_stats(db: Session = Depends(get_db)) -> dict:
    latest_run = _get_latest_discovery_run(db)

    if latest_run is None:
        return {
            "last_refresh": None,
            "total_jobs": 0,
            "providers_enabled": provider_registry.list_enabled_providers(),
            "eligible_jobs": 0,
            "average_match_score": None,
        }

    return {
        "last_refresh": latest_run.completed_at,
        "total_jobs": latest_run.total_unique_jobs,
        "providers_enabled": provider_registry.list_enabled_providers(),
        "eligible_jobs": latest_run.total_eligible_jobs,
        "average_match_score": latest_run.average_match_score,
    }


@router.get("/providers")
def get_provider_health() -> list[dict]:
    registered = provider_registry.list_registered_providers()
    enabled = set(provider_registry.list_enabled_providers())

    return [
        {"provider_name": name, "enabled": name in enabled}
        for name in registered
    ]


@router.post("/discover")
def discover_jobs(
    payload: DiscoverJobsRequest,
    service: JobDiscoveryService = Depends(_get_job_discovery_service),
    db: Session = Depends(get_db),
) -> dict:
    try:
        run = service.discover_jobs(
            search_keywords=payload.search_keywords,
            preferred_locations=payload.preferred_locations,
            work_modes=payload.work_modes,
            job_types=payload.job_types,
        )
    except JobDiscoveryError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)
        ) from exc

    statement = (
        select(Job)
        .where(Job.discovery_run_id == run.id)
        .order_by(Job.is_live.desc().nullslast(), Job.match_score.desc().nullslast())
    )
    ranked_jobs = list(db.execute(statement).scalars().all())

    active_resume = db.execute(
        select(Resume).where(Resume.is_active == True).order_by(Resume.created_at.desc())
    ).scalars().first()
    profile_source = "resume" if active_resume else "default"

    return {
        "total_jobs_fetched": run.total_jobs_fetched,
        "eligible_jobs": run.total_eligible_jobs,
        "profile_source": profile_source,
        "active_resume_filename": active_resume.original_filename if active_resume else None,
        "ranked_jobs": [_discovered_job_to_dict(job) for job in ranked_jobs],
        "provider_statistics": {
            "providers_used": run.providers_used,
            "total_unique_jobs": run.total_unique_jobs,
            "duration_ms": run.duration_ms,
            "status": run.status,
        },
    }


@router.post("/refresh")
def refresh_jobs(
    payload: DiscoverJobsRequest,
    service: JobDiscoveryService = Depends(_get_job_discovery_service),
    db: Session = Depends(get_db),
) -> dict:
    return discover_jobs(payload, service, db)


@router.get("/{job_id}")
def get_job(job_id: uuid.UUID, db: Session = Depends(get_db)) -> dict:
    service = JobsService(db)
    try:
        job = service.get_job(job_id)
    except JobNotFoundError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)
        ) from exc

    return _job_to_dict(job)


@router.delete("/{job_id}")
def delete_job(job_id: uuid.UUID, db: Session = Depends(get_db)) -> dict:
    service = JobsService(db)
    try:
        service.delete_job(job_id)
    except JobNotFoundError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)
        ) from exc
    except JobCreationError as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(exc)
        ) from exc

    return {"success": True, "message": "Job deleted successfully"}