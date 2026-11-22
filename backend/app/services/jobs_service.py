import logging
import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.job import Job
from app.services.linkedin_fetcher import LinkedInFetchError, LinkedInFetcher
from app.services.scraper import JobScraper, ScraperError

logger = logging.getLogger(__name__)


class JobNotFoundError(Exception):
    pass


class JobCreationError(Exception):
    pass


class JobsService:
    def __init__(self, db: Session) -> None:
        self._db = db
        self._linkedin_fetcher = LinkedInFetcher()
        self._scraper = JobScraper()

    def create_job(
        self,
        title: str,
        company: str,
        location: str | None = None,
        description: str | None = None,
        url: str | None = None,
        source: str | None = None,
    ) -> Job:
        job = Job(
            title=title,
            company=company,
            location=location,
            description=description,
            url=url,
            source=source,
        )

        try:
            self._db.add(job)
            self._db.commit()
            self._db.refresh(job)
        except Exception as exc:
            self._db.rollback()
            logger.error("Failed to create job record: %s", exc)
            raise JobCreationError("Failed to save job to database") from exc

        return job

    def create_job_from_url(self, url: str, source: str = "manual") -> Job:
        try:
            if "linkedin.com" in url.lower():
                description = self._linkedin_fetcher.fetch_job_description(url)
            else:
                description = self._scraper.fetch_text(url)
        except (LinkedInFetchError, ScraperError) as exc:
            logger.error("Failed to fetch job description from %s: %s", url, exc)
            raise JobCreationError(f"Failed to fetch job description from URL: {url}") from exc

        return self.create_job(
            title="Untitled Job",
            company="Unknown",
            description=description,
            url=url,
            source=source,
        )

    def get_job(self, job_id: uuid.UUID) -> Job:
        job = self._db.get(Job, job_id)
        if job is None:
            raise JobNotFoundError(f"Job not found: {job_id}")
        return job

    def list_jobs(self, limit: int = 50, offset: int = 0) -> list[Job]:
        statement = (
            select(Job)
            .order_by(Job.created_at.desc())
            .limit(limit)
            .offset(offset)
        )
        return list(self._db.execute(statement).scalars().all())

    def delete_job(self, job_id: uuid.UUID) -> bool:
        job = self.get_job(job_id)

        try:
            self._db.delete(job)
            self._db.commit()
        except Exception as exc:
            self._db.rollback()
            logger.error("Failed to delete job record: %s", exc)
            raise JobCreationError("Failed to delete job from database") from exc

        return True