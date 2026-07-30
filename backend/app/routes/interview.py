# app/routes/interview.py

import logging

from app.services.ai.factory import get_ai_service
from fastapi import APIRouter
from fastapi import Depends
from fastapi import HTTPException

from sqlalchemy.orm import Session

from app.database import get_db

from app.models.resume import Resume
from app.models.job import Job

from app.services.interview_service import InterviewService
from app.services.interview_service import InterviewServiceError
from app.services.ai.factory import get_ai_service

router = APIRouter(
    prefix="/interview",
    tags=["Interview"]
)

logger = logging.getLogger(__name__)

ai_service = get_ai_service()
interview_service = InterviewService(ai_service)


@router.post("/{job_id}")
def generate_interview(
    job_id: int,
    db: Session = Depends(get_db)
):

    logger.info("Interview request started (job_id=%s)", job_id)

    try:
        resume = (
            db.query(Resume)
            .order_by(Resume.id.desc())
            .first()
        )

        if not resume:
            logger.info("Resume not found for interview request.")
            raise HTTPException(
                status_code=404,
                detail="Resume not found."
            )

        logger.info("Resume loaded (resume_id=%s)", resume.id)

        job = (
            db.query(Job)
            .filter(Job.id == job_id)
            .first()
        )

        if not job:
            logger.info("Job not found for interview request (job_id=%s)", job_id)
            raise HTTPException(
                status_code=404,
                detail="Job not found."
            )

        logger.info("Job loaded (job_id=%s)", job.id)

        try:
            questions = interview_service.generate_interview_questions(resume, job)
        except InterviewServiceError:
            logger.exception(
                "Interview generation failed (resume_id=%s, job_id=%s)",
                resume.id,
                job.id
            )
            raise HTTPException(
                status_code=502,
                detail="Interview generation failed."
            )

        logger.info(
            "Interview questions generated (resume_id=%s, job_id=%s)",
            resume.id,
            job.id
        )

        response = {
            "success": True,
            "job": {
                "id": job.id,
                "title": job.title,
                "company": job.company
            },
            "questions": {
                "technical_questions": questions["technical_questions"],
                "project_questions": questions["project_questions"],
                "behavioural_questions": questions["behavioural_questions"],
                "hr_questions": questions["hr_questions"]
            }
        }

        logger.info("Response returned (resume_id=%s, job_id=%s)", resume.id, job.id)

        return response

    except HTTPException:
        raise

    except Exception:
        logger.exception(
            "Unexpected error during interview generation (job_id=%s)", job_id
        )
        raise HTTPException(
            status_code=500,
            detail="Internal server error."
        )