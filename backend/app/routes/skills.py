from collections import Counter

from fastapi import APIRouter
from fastapi import Depends

from sqlalchemy.orm import Session

from app.database import get_db
from app.models.job import Job
from app.models.resume import Resume

router = APIRouter()


@router.get("/gap-analysis")
def skill_gap_analysis(
    db: Session = Depends(get_db)
):

    resume = (
        db.query(Resume)
        .order_by(Resume.id.desc())
        .first()
    )

    if not resume:
        return {
            "message": "No resume found"
        }

    resume_skills = set(
        skill.strip().lower()
        for skill in resume.skills.split(",")
    )

    counter = Counter()

    jobs = db.query(Job).all()

    for job in jobs:

        if not job.skills:
            continue

        job_skills = set(
            skill.strip().lower()
            for skill in job.skills.split(",")
        )

        missing = job_skills - resume_skills

        for skill in missing:
            counter[skill] += 1

    return {
        "top_missing_skills":
        dict(counter.most_common(20))
    }