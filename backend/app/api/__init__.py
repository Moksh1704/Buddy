from app.api.ats import router as ats_router
from app.api.dashboard import router as dashboard_router
from app.api.interview import router as interview_router
from app.api.job_match import router as job_match_router
from app.api.jobs import router as jobs_router
from app.api.api_resume import router as resume_router
from app.api.skills import router as skills_router
from app.api.tracker import router as tracker_router

__all__ = [
    "resume_router",
    "ats_router",
    "jobs_router",
    "job_match_router",
    "tracker_router",
    "dashboard_router",
    "interview_router",
    "skills_router",
]