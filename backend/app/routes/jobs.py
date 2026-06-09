from datetime import datetime

from fastapi import APIRouter
from fastapi import Depends

from sqlalchemy.orm import Session

from app.database import get_db

from app.models.job import Job
from app.models.resume import Resume

from app.services.matcher import (
    calculate_match
)

from app.services.linkedin_fetcher import (
    fetch_jobs
)

from app.services.job_skill_extractor import (
    extract_job_skills
)

router = APIRouter()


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

    count = 0

    for job in jobs:

        existing = (
            db.query(Job)
            .filter(
                Job.apply_link ==
                job.get("url")
            )
            .first()
        )

        if existing:
            continue

        new_job = Job(
            title=job.get("title"),

            company=job.get(
                "companyName"
            ),

            location=job.get(
                "location"
            ),

            description=job.get(
                "description"
            ),

            skills="",

            apply_link=job.get(
                "url"
            ),

            source="LinkedIn",

            posted_date=job.get(
                "postedDate"
            ),

            posted_time_ago=job.get(
                "postedTimeAgo"
            ),

            experience_level=job.get(
                "experienceLevel"
            ),

            contract_type=job.get(
                "contractType"
            ),

            salary=job.get(
                "salary"
            ),

            applications_count=job.get(
                "applicationsCount"
            ),

            fetched_at=datetime.utcnow()
        )

        db.add(
            new_job
        )

        count += 1

    db.commit()

    return {
        "message":
        f"{count} jobs saved"
    }


@router.get("/extract-skills")
def extract_skills(
    db: Session = Depends(get_db)
):

    jobs = db.query(
        Job
    ).all()

    updated = 0

    for job in jobs:

        if not job.description:
            continue

        skills = (
            extract_job_skills(
                job.description
            )
        )

        job.skills = ",".join(
            skills
        )

        updated += 1

    db.commit()

    return {
        "updated_jobs":
        updated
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
            "message":
            "No resume found"
        }

    resume_skills = (
        resume.skills
        .split(",")
    )

    jobs = db.query(
        Job
    ).all()

    results = []

    for job in jobs:

        if not job.skills:
            continue

        job_skills = (
            job.skills
            .split(",")
        )

        match = (
            calculate_match(
                resume_skills,
                job_skills
            )
        )

        results.append({

            "id": job.id,

            "title": job.title,

            "company": job.company,

            "location": job.location,

            "posted": job.posted_time_ago,

            "salary": job.salary,

            "match_score":
                match["score"],

            "matched_skills":
                match[
                    "matched_skills"
                ],

            "missing_skills":
                match[
                    "missing_skills"
                ],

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

    matched = (
        matched_jobs(db)
    )

    return [

        job

        for job in matched

        if job[
            "match_score"
        ] >= 70
    ]


@router.get("/fresher")
def fresher_jobs(
    db: Session = Depends(get_db)
):

    keywords = [

        "fresher",

        "intern",

        "graduate",

        "entry",

        "junior"
    ]

    jobs = (
        db.query(Job)
        .all()
    )

    result = []

    for job in jobs:

        text = (
            f"{job.title} "
            f"{job.description}"
        ).lower()

        if any(
            keyword in text
            for keyword
            in keywords
        ):
            result.append(
                job
            )

    return result