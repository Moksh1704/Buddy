import uuid
from dataclasses import dataclass, field
from datetime import date, datetime, timezone

from app.services.jobs_service import JobsService
from app.services.profile_service import ProfileService
from app.services.resume_service import ResumeService
from app.services.tracker_service import TrackerService

APPLIED_STATUS = "applied"
INTERVIEW_STATUS = "interview"
OFFER_STATUS = "offer"
REJECTED_STATUS = "rejected"

RECENT_APPLICATIONS_LIMIT = 5
UPCOMING_INTERVIEWS_LIMIT = 5


@dataclass
class ResumeSummary:
    uploaded: bool
    filename: str | None = None
    uploaded_at: datetime | None = None
    latest_ats_score: int | None = None


@dataclass
class JobsSummary:
    total_jobs: int = 0
    eligible_jobs: int = 0
    new_jobs_today: int = 0
    saved_jobs: int = 0


@dataclass
class ApplicationsSummary:
    total: int = 0
    applied: int = 0
    interview: int = 0
    offer: int = 0
    rejected: int = 0


@dataclass
class RecentApplication:
    id: uuid.UUID
    company: str
    role: str
    status: str
    applied_at: datetime


@dataclass
class UpcomingInterview:
    id: uuid.UUID
    company: str
    role: str
    interview_date: datetime
    interview_type: str | None = None


@dataclass
class JobMatchSummary:
    average_match_score: float = 0.0
    highest_match_score: float = 0.0
    recently_matched_jobs: list[dict] = field(default_factory=list)


@dataclass
class DashboardResponse:
    user_name: str
    resume: ResumeSummary
    jobs: JobsSummary
    applications: ApplicationsSummary
    recent_applications: list[RecentApplication]
    upcoming_interviews: list[UpcomingInterview]
    job_match: JobMatchSummary
    next_action: str
    notifications: list[str]


class DashboardService:
    def __init__(
        self,
        resume_service: ResumeService,
        jobs_service: JobsService,
        tracker_service: TrackerService,
        profile_service: ProfileService | None = None,
    ) -> None:
        self._resume_service = resume_service
        self._jobs_service = jobs_service
        self._tracker_service = tracker_service
        self._profile_service = profile_service

    def _get_user_name(self) -> str:
        if self._profile_service:
            try:
                profile = self._profile_service.get_profile()
                if profile and profile.full_name:
                    return profile.full_name.strip()
            except Exception:
                pass
        return "Moksha"

    def get_dashboard(self) -> DashboardResponse:
        user_name = self._get_user_name()
        resume_summary = self._build_resume_summary()
        jobs_summary = self._build_jobs_summary()
        applications = self._tracker_service.list_applications(limit=1000)
        applications_summary = self._build_applications_summary(applications)
        recent_applications = self._build_recent_applications(applications)
        upcoming_interviews = self._build_upcoming_interviews(applications)
        job_match_summary = self._build_job_match_summary()

        next_action = self._determine_next_action(
            resume_summary, jobs_summary, applications_summary, upcoming_interviews
        )
        notifications = self._build_notifications(
            resume_summary, jobs_summary, applications_summary, upcoming_interviews
        )

        return DashboardResponse(
            user_name=user_name,
            resume=resume_summary,
            jobs=jobs_summary,
            applications=applications_summary,
            recent_applications=recent_applications,
            upcoming_interviews=upcoming_interviews,
            job_match=job_match_summary,
            next_action=next_action,
            notifications=notifications,
        )

    def _build_resume_summary(self) -> ResumeSummary:
        resume = self._resume_service.get_active_resume()
        if resume is None:
            return ResumeSummary(uploaded=False)

        latest_ats_score = None
        if resume.ats_analysis and isinstance(resume.ats_analysis, dict):
            latest_ats_score = (
                resume.ats_analysis.get("overall_score")
                or resume.ats_analysis.get("ats_score")
                or resume.ats_analysis.get("score")
            )

        return ResumeSummary(
            uploaded=True,
            filename=resume.original_filename,
            uploaded_at=resume.created_at,
            latest_ats_score=latest_ats_score,
        )

    def _build_jobs_summary(self) -> JobsSummary:
        jobs = self._jobs_service.list_jobs(limit=1000)
        today = datetime.now(timezone.utc).date()

        new_jobs_today = sum(
            1 for job in jobs if self._is_same_day(job.created_at, today)
        )
        eligible_jobs = sum(
            1
            for job in jobs
            if getattr(job, "is_eligible", False)
            or (getattr(job, "match_score", None) is not None and job.match_score >= 70)
        )

        return JobsSummary(
            total_jobs=len(jobs),
            eligible_jobs=eligible_jobs,
            new_jobs_today=new_jobs_today,
            saved_jobs=0,
        )

    def _is_same_day(self, timestamp: datetime | None, target_date: date) -> bool:
        if timestamp is None:
            return False
        return timestamp.date() == target_date

    def _build_applications_summary(self, applications: list) -> ApplicationsSummary:
        summary = ApplicationsSummary(total=len(applications))

        for application in applications:
            status_lower = (application.status or "").lower()
            if status_lower in (APPLIED_STATUS, "in_review", "in review"):
                summary.applied += 1
            elif status_lower in (INTERVIEW_STATUS, "interviewing"):
                summary.interview += 1
            elif status_lower in (OFFER_STATUS, "accepted"):
                summary.offer += 1
            elif status_lower in (REJECTED_STATUS,):
                summary.rejected += 1

        return summary

    def _build_recent_applications(self, applications: list) -> list[RecentApplication]:
        sorted_applications = sorted(
            applications, key=lambda app: app.applied_at, reverse=True
        )

        return [
            RecentApplication(
                id=application.id,
                company=application.company,
                role=application.job_title,
                status=application.status,
                applied_at=application.applied_at,
            )
            for application in sorted_applications[:RECENT_APPLICATIONS_LIMIT]
        ]

    def _build_upcoming_interviews(self, applications: list) -> list[UpcomingInterview]:
        interview_applications = [
            application
            for application in applications
            if (application.status or "").lower() in (INTERVIEW_STATUS, "interviewing")
        ]

        sorted_applications = sorted(
            interview_applications, key=lambda app: app.applied_at
        )

        return [
            UpcomingInterview(
                id=application.id,
                company=application.company,
                role=application.job_title,
                interview_date=application.applied_at,
                interview_type="Interview",
            )
            for application in sorted_applications[:UPCOMING_INTERVIEWS_LIMIT]
        ]

    def _build_job_match_summary(self) -> JobMatchSummary:
        return JobMatchSummary(
            average_match_score=0.0,
            highest_match_score=0.0,
            recently_matched_jobs=[],
        )

    def _determine_next_action(
        self,
        resume_summary: ResumeSummary,
        jobs_summary: JobsSummary,
        applications_summary: ApplicationsSummary,
        upcoming_interviews: list[UpcomingInterview],
    ) -> str:
        if not resume_summary.uploaded:
            return "Upload your resume."

        if upcoming_interviews:
            return "Prepare for your upcoming interview."

        if resume_summary.latest_ats_score is None:
            return "Complete ATS analysis."

        if jobs_summary.saved_jobs > 0:
            return f"Apply to {jobs_summary.saved_jobs} saved jobs."

        if jobs_summary.eligible_jobs > 0:
            return "Review jobs you're eligible for."

        return "Explore new job opportunities."

    def _build_notifications(
        self,
        resume_summary: ResumeSummary,
        jobs_summary: JobsSummary,
        applications_summary: ApplicationsSummary,
        upcoming_interviews: list[UpcomingInterview],
    ) -> list[str]:
        notifications: list[str] = []

        if resume_summary.uploaded:
            notifications.append("Resume uploaded")

        if jobs_summary.new_jobs_today > 0:
            notifications.append(
                f"{jobs_summary.new_jobs_today} new jobs available today"
            )

        if upcoming_interviews:
            notifications.append(
                f"{len(upcoming_interviews)} upcoming interview(s) scheduled"
            )

        if resume_summary.latest_ats_score is not None:
            notifications.append("ATS analysis completed")

        return notifications