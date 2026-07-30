# app/routes/jobs.py

import logging
import os
import uuid
from datetime import datetime
from typing import Optional

from fastapi import APIRouter
from fastapi import Depends
from fastapi import File
from fastapi import Form
from fastapi import HTTPException
from fastapi import UploadFile

from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError

from app.database import get_db

from app.models.job import Job
from app.models.resume import Resume

from app.services.linkedin_fetcher import fetch_jobs
from app.services.matcher import calculate_match
from app.services.job_skill_extractor import extract_job_skills
from app.services.parser import extract_text_from_pdf
from app.services.ai.gemini_service import GeminiService
from app.services.ai.gemini_service import GeminiServiceError

from app.models.applied_job import AppliedJob

router = APIRouter()

logger = logging.getLogger(__name__)

UPLOAD_DIR = "uploads"

os.makedirs(UPLOAD_DIR, exist_ok=True)

ai_service = get_ai_service()


@router.get("/")
def jobs_home():

    return {
        "message": "Jobs API Running"
    }


@router.get("/fetch-linkedin")
def fetch_linkedin_jobs(
    db: Session = Depends(get_db)
):

    jobs = fetch_jobs()

    saved = 0

    for job in jobs:

        apply_link = job.get("applyUrl")

        existing = (
            db.query(Job)
            .filter(
                Job.apply_link == apply_link
            )
            .first()
        )

        if existing:
            continue

        skills = job.get("skills", [])

        new_job = Job(

            title=job.get("jobTitle"),

            company=job.get("companyName"),

            location=job.get("location"),

            description=job.get(
                "jobDescription"
            ),

            skills=",".join(skills),

            apply_link=apply_link,

            source="LinkedIn",

            posted_time_ago=job.get(
                "postedTime"
            ),

            experience_level=job.get(
                "seniorityLevel"
            ),

            fetched_at=datetime.utcnow()
        )

        db.add(new_job)

        saved += 1

    db.commit()

    return {
        "message": f"{saved} jobs saved"
    }


@router.get("/extract-skills")
def extract_skills(
    db: Session = Depends(get_db)
):

    jobs = db.query(Job).all()

    updated = 0

    for job in jobs:

        if not job.description:
            continue

        skills = extract_job_skills(
            job.description
        )

        job.skills = ",".join(skills)

        updated += 1

    db.commit()

    return {
        "updated_jobs": updated
    }


@router.get("/all")
def get_all_jobs(
    db: Session = Depends(get_db)
):

    jobs = (
        db.query(Job)
        .order_by(
            Job.fetched_at.desc()
        )
        .all()
    )

    return jobs


@router.get("/latest")
def latest_jobs(
    db: Session = Depends(get_db)
):

    jobs = (
        db.query(Job)
        .order_by(
            Job.fetched_at.desc()
        )
        .limit(20)
        .all()
    )

    return jobs


@router.get("/matched")
def matched_jobs(
    db: Session = Depends(get_db)
):

    resume = (
        db.query(Resume)
        .order_by(
            Resume.id.desc()
        )
        .first()
    )

    if not resume:

        return {
            "message": "No resume found"
        }

    jobs = db.query(Job).all()

    results = []

    for job in jobs:

        match = calculate_match(
            resume,
            job
        )

        results.append({

            "id": job.id,

            "title": job.title,

            "company": job.company,

            "location": job.location,

            "posted": job.posted_time_ago,

            "experience_level":
                job.experience_level,

            "apply_link":
                job.apply_link,

            "match_score":
                match["match_score"],

            "matched_required_skills":
                match["matched_required_skills"],

            "missing_required_skills":
                match["missing_required_skills"],

            "matched_preferred_skills":
                match["matched_preferred_skills"],

            "missing_preferred_skills":
                match["missing_preferred_skills"],

            "matched_keywords":
                match["matched_keywords"],

            "missing_keywords":
                match["missing_keywords"],

            "strengths":
                match["strengths"],

            "weaknesses":
                match["weaknesses"],

            "recommendations":
                match["recommendations"]
        })

    results.sort(
        key=lambda x:
        x["match_score"],
        reverse=True
    )

    return results


@router.get("/high-match")
def high_match_jobs(
    db: Session = Depends(get_db)
):

    matches = matched_jobs(db)

    return [

        job

        for job in matches

        if job["match_score"] >= 60
    ]


@router.get("/fresher")
def fresher_jobs(
    db: Session = Depends(get_db)
):

    jobs = db.query(Job).all()

    result = []

    for job in jobs:

        level = (
            job.experience_level or ""
        ).lower()

        title = (
            job.title or ""
        ).lower()

        if (

            "entry" in level

            or

            "associate" in level

            or

            "intern" in title

            or

            "junior" in title

            or

            "fresher" in title

        ):

            result.append({

                "id": job.id,

                "title": job.title,

                "company": job.company,

                "location": job.location,

                "posted": job.posted_time_ago,

                "apply_link":
                    job.apply_link
            })

    return result


@router.get("/dashboard")
def dashboard(
    db: Session = Depends(get_db)
):

    matched = matched_jobs(db)

    latest_db = (

        db.query(Job)

        .order_by(
            Job.id.desc()
        )

        .limit(10)

        .all()
    )

    latest_jobs = []

    for job in latest_db:

        latest_jobs.append({

            "id":
                job.id,

            "title":
                job.title,

            "company":
                job.company,

            "location":
                job.location,

            "posted":
                job.posted_time_ago,

            "apply_link":
                job.apply_link
        })

    fresher = fresher_jobs(db)

    skill_gap_counter = {}

    for job in matched:

        for skill in job["missing_required_skills"]:

            skill_gap_counter[skill] = (

                skill_gap_counter.get(
                    skill,
                    0
                )
                + 1
            )

    skill_gaps = sorted(

        skill_gap_counter.items(),

        key=lambda x: x[1],

        reverse=True

    )[:10]

    return {

        "good_morning":
            "Good Morning Moksha",

        "stats": {

            "total_jobs":
                db.query(Job).count(),

            "top_matches":
                len(
                    [
                        job
                        for job in matched
                        if job["match_score"] >= 60
                    ]
                ),

            "fresher_jobs":
                len(fresher),

            "applied_jobs":
                db.query(
                    AppliedJob
                ).count()
        },

        "top_matches":
            matched[:10],

        "latest_jobs":
            latest_jobs,

        "skill_gaps":
            skill_gaps
    }


@router.post("/apply/{job_id}")
def apply_job(
    job_id: int,
    db: Session = Depends(get_db)
):

    existing = (

        db.query(AppliedJob)

        .filter(
            AppliedJob.job_id == job_id
        )

        .first()
    )

    if existing:

        return {
            "message":
            "Already applied"
        }

    applied = AppliedJob(
        job_id=job_id
    )

    db.add(applied)

    db.commit()

    return {
        "message":
        "Job marked as applied"
    }


@router.get("/applied")
def get_applied_jobs(
    db: Session = Depends(get_db)
):

    applied_jobs = (

        db.query(AppliedJob)

        .order_by(
            AppliedJob.applied_at.desc()
        )

        .all()
    )

    result = []

    for item in applied_jobs:

        job = (

            db.query(Job)

            .filter(
                Job.id == item.job_id
            )

            .first()
        )

        if not job:
            continue

        result.append({

            "id":
                job.id,

            "title":
                job.title,

            "company":
                job.company,

            "location":
                job.location,

            "posted":
                job.posted_time_ago,

            "apply_link":
                job.apply_link,

            "applied_at":
                item.applied_at
        })

    return result


@router.post("/analyze")
async def analyze_job(
    description: Optional[str] = Form(None),
    file: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db)
):

    logger.info("Job analysis started")

    job_description: Optional[str] = None
    file_path: Optional[str] = None

    try:
        if file is not None:

            if (
                file.content_type != "application/pdf"
                or not file.filename.lower().endswith(".pdf")
            ):
                logger.info("Rejected non-PDF upload: %s", file.filename)
                raise HTTPException(
                    status_code=400,
                    detail="Only PDF files are supported."
                )

            content = await file.read()

            if not content:
                logger.info("Rejected empty file upload: %s", file.filename)
                raise HTTPException(
                    status_code=400,
                    detail="Only PDF files are supported."
                )

            unique_filename = f"{uuid.uuid4()}.pdf"

            file_path = os.path.join(
                UPLOAD_DIR,
                unique_filename
            )

            with open(file_path, "wb") as f:
                f.write(content)

            try:
                job_description = extract_text_from_pdf(file_path)
            except Exception:
                logger.exception(
                    "PDF text extraction failed for %s", file.filename
                )
                raise HTTPException(
                    status_code=400,
                    detail="Failed to extract text from the uploaded PDF."
                )

        elif description is not None:
            job_description = description

        if not job_description or not job_description.strip():
            logger.info("Rejected empty job description")
            raise HTTPException(
                status_code=400,
                detail="Job description must not be empty."
            )

        try:
            analysis = ai_service.analyze_job_description(job_description)
        except GeminiServiceError:
            logger.exception("Gemini job description analysis failed")
            raise HTTPException(
                status_code=502,
                detail="Job analysis failed"
            )

        job = Job(
            title=analysis.get("title"),
            company=analysis.get("company"),
            location=analysis.get("location"),
            description=job_description,
            required_skills=analysis.get("required_skills"),
            preferred_skills=analysis.get("preferred_skills"),
            responsibilities=analysis.get("responsibilities"),
            qualifications=analysis.get("qualifications"),
            education_requirements=analysis.get("education_requirements"),
            experience_requirements=analysis.get("experience_requirements"),
            keywords=analysis.get("keywords"),
            analysis_summary=analysis.get("analysis_summary"),
            fetched_at=datetime.utcnow()
        )

        try:
            db.add(job)
            db.commit()
            db.refresh(job)
        except SQLAlchemyError:
            db.rollback()
            logger.exception("Database commit failed while saving analyzed job")
            raise HTTPException(
                status_code=500,
                detail="Failed to save analyzed job"
            )

        logger.info("Job analysis completed (job_id=%s)", job.id)

        return {
            "success": True,
            "message": "Job analyzed successfully",
            "data": {
                "id": job.id,
                "title": job.title,
                "company": job.company,
                "location": job.location,
                "description": job.description,
                "required_skills": job.required_skills,
                "preferred_skills": job.preferred_skills,
                "responsibilities": job.responsibilities,
                "qualifications": job.qualifications,
                "education_requirements": job.education_requirements,
                "experience_requirements": job.experience_requirements,
                "keywords": job.keywords,
                "analysis_summary": job.analysis_summary
            }
        }

    finally:
        if file_path and os.path.exists(file_path):
            try:
                os.remove(file_path)
                logger.info("Temporary file deleted: %s", file_path)
            except OSError:
                logger.exception("Failed to delete temporary file: %s", file_path)


@router.get("/analyze/latest")
def latest_analyzed_job(
    db: Session = Depends(get_db)
):

    job = (
        db.query(Job)
        .filter(Job.analysis_summary.isnot(None))
        .order_by(Job.id.desc())
        .first()
    )

    if not job:
        return {
            "message": "No jobs found"
        }

    return {
        "id": job.id,
        "title": job.title,
        "company": job.company,
        "location": job.location,
        "description": job.description,
        "required_skills": job.required_skills,
        "preferred_skills": job.preferred_skills,
        "responsibilities": job.responsibilities,
        "qualifications": job.qualifications,
        "education_requirements": job.education_requirements,
        "experience_requirements": job.experience_requirements,
        "keywords": job.keywords,
        "analysis_summary": job.analysis_summary
    }