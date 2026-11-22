from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.services.dashboard_service import DashboardService
from app.services.jobs_service import JobsService
from app.services.profile_service import ProfileService
from app.services.resume_service import ResumeService
from app.services.tracker_service import TrackerService

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


def _get_dashboard_service(db: Session = Depends(get_db)) -> DashboardService:
    resume_service = ResumeService(db)
    jobs_service = JobsService(db)
    tracker_service = TrackerService(db)
    profile_service = ProfileService(db)
    return DashboardService(resume_service, jobs_service, tracker_service, profile_service)


@router.get("/")
def get_dashboard(service: DashboardService = Depends(_get_dashboard_service)) -> dict:
    dashboard = service.get_dashboard()

    return {
        "user_name": dashboard.user_name,
        "resume": {
            "uploaded": dashboard.resume.uploaded,
            "filename": dashboard.resume.filename,
            "uploaded_at": dashboard.resume.uploaded_at,
            "latest_ats_score": dashboard.resume.latest_ats_score,
        },
        "jobs": {
            "total_jobs": dashboard.jobs.total_jobs,
            "eligible_jobs": dashboard.jobs.eligible_jobs,
            "new_jobs_today": dashboard.jobs.new_jobs_today,
            "saved_jobs": dashboard.jobs.saved_jobs,
        },
        "applications": {
            "total": dashboard.applications.total,
            "applied": dashboard.applications.applied,
            "interview": dashboard.applications.interview,
            "offer": dashboard.applications.offer,
            "rejected": dashboard.applications.rejected,
        },
        "recent_applications": [
            {
                "id": str(application.id),
                "company": application.company,
                "role": application.role,
                "status": application.status,
                "applied_at": application.applied_at,
            }
            for application in dashboard.recent_applications
        ],
        "upcoming_interviews": [
            {
                "id": str(interview.id),
                "company": interview.company,
                "role": interview.role,
                "interview_date": interview.interview_date,
                "interview_type": interview.interview_type,
            }
            for interview in dashboard.upcoming_interviews
        ],
        "job_match": {
            "average_match_score": dashboard.job_match.average_match_score,
            "highest_match_score": dashboard.job_match.highest_match_score,
            "recently_matched_jobs": dashboard.job_match.recently_matched_jobs,
        },
        "next_action": dashboard.next_action,
        "notifications": dashboard.notifications,
    }