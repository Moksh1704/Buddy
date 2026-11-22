import logging
from datetime import datetime

from app.services.ai.factory import get_ai_service
from fastapi import APIRouter
from fastapi import Depends
from fastapi import Query

from sqlalchemy.orm import Session

from app.database import get_db

from app.models.job import Job
from app.models.resume import Resume

from app.services.linkedin_fetcher import fetch_jobs
from app.services.matcher import calculate_match
from app.services.job_skill_extractor import extract_job_skills
from backend.app.services.ai.gemini import GeminiServiceError

from app.models.applied_job import AppliedJob

router = APIRouter()

logger = logging.getLogger(__name__)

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


@router.post("/analyze")
def analyze_jobs(
    limit: int = Query(default=5, ge=1),
    db: Session = Depends(get_db)
):

    unanalyzed_jobs = (
        db.query(Job)
        .filter(Job.required_skills.is_(None))
        .filter(Job.description.isnot(None))
        .limit(limit)
        .all()
    )

    processed = 0
    updated = 0
    failed = 0

    for job in unanalyzed_jobs:

        processed += 1

        try:
            analysis = ai_service.analyze_job_description(
                job.description
            )

            job.required_skills = analysis["required_skills"]
            job.preferred_skills = analysis["preferred_skills"]
            job.responsibilities = analysis["responsibilities"]
            job.qualifications = analysis["qualifications"]
            job.education_requirements = analysis["education_requirements"]
            job.experience_requirements = analysis["experience_requirements"]
            job.keywords = analysis["keywords"]
            job.analysis_summary = analysis["analysis_summary"]

            db.commit()
            db.refresh(job)

            updated += 1

        except Exception:
            failed += 1
            db.rollback()
            logger.exception(
                "Gemini job analysis failed (job_id=%s)", job.id
            )
            continue

    remaining = (
        db.query(Job)
        .filter(Job.required_skills.is_(None))
        .filter(Job.description.isnot(None))
        .count()
    )

    return {
        "processed": processed,
        "updated": updated,
        "failed": failed,
        "remaining": remaining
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

        if not job.required_skills:
            continue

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

            "match_score":
                match["match_score"],

            "matched_skills":
                match["matched_required_skills"],

            "missing_skills":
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
                match["recommendations"],

            "apply_link":
                job.apply_link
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

        for skill in job["missing_skills"]:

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