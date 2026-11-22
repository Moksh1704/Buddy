import logging
import time
import uuid
from datetime import datetime, timezone
from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.discovery_run import DiscoveryRun
from app.models.job import Job
from app.models.profile import Profile
from app.models.resume import Resume
from app.services.deduplicator import DeduplicationError, JobDeduplicator
from app.services.eligibility_service import (
    EligibilityService,
    EmploymentType,
    JobRequirements,
    LocationPreference,
    UserProfile,
)
from app.services.matcher import Matcher, MatcherJob, MatcherProfile, MatchResult
from app.services.normalizer import (
    JobNormalizer,
    NormalizationError,
    UnsupportedProviderError,
)
from app.services.profile_service import ProfileNotFoundError, ProfileService
from app.services.providers.base_provider import BaseJobProvider, JobProviderError
from app.services.providers.provider_registry import ProviderRegistry, provider_registry

logger = logging.getLogger(__name__)

DEFAULT_JOB_LIMIT_PER_PROVIDER = 300

STATUS_RUNNING = "running"
STATUS_COMPLETED = "completed"
STATUS_FAILED = "failed"


class JobDiscoveryError(Exception):
    pass


class JobDiscoveryService:
    """Orchestrates the end-to-end job discovery pipeline and persists results.

    This service coordinates existing components (providers, normalizer,
    deduplicator, eligibility service, matcher) to fetch, clean, filter,
    and rank jobs for a candidate, then persists the discovery run and the
    resulting jobs to PostgreSQL. It does not implement scraping,
    normalization, eligibility, or scoring logic itself.
    """

    def __init__(
        self,
        db: Session,
        profile_service: ProfileService,
        registry: ProviderRegistry = provider_registry,
    ) -> None:
        self._db = db
        self._profile_service = profile_service
        self._registry = registry
        self._normalizer = JobNormalizer()
        self._deduplicator = JobDeduplicator()
        self._eligibility_service = EligibilityService()
        self._matcher = Matcher()

    def discover_jobs(
        self,
        search_keywords: list[str],
        preferred_locations: list[str] | None = None,
        work_modes: list[str] | None = None,
        job_types: list[str] | None = None,
        limit_per_provider: int = DEFAULT_JOB_LIMIT_PER_PROVIDER,
    ) -> DiscoveryRun:
        """Run the full discovery pipeline, persist results, and return the run.

        Raises:
            JobDiscoveryError: If the candidate profile cannot be loaded.
        """
        try:
            profile = self._profile_service.get_profile()
            # If an active resume exists, sync fresher experience if applicable
            statement = (
                select(Resume)
                .where(Resume.is_active == True)
                .order_by(Resume.created_at.desc())
                .limit(1)
            )
            active_resume = self._db.execute(statement).scalar_one_or_none()
            if active_resume and active_resume.parsed_text:
                text_lower = active_resume.parsed_text.lower()
                is_fresher_cv = any(term in text_lower for term in ["2026", "2025", "student", "graduate", "intern", "fresher"])
                if is_fresher_cv and (profile.total_experience_years is None or float(profile.total_experience_years) > 0.0):
                    profile.total_experience_years = 0.0
                    try:
                        self._db.commit()
                    except Exception:
                        self._db.rollback()
        except ProfileNotFoundError:
            profile = self._ensure_candidate_profile(
                search_keywords=search_keywords,
                preferred_locations=preferred_locations,
                work_modes=work_modes,
                job_types=job_types,
            )

        run = self._create_discovery_run()
        start_time = time.monotonic()

        try:
            raw_jobs_by_provider = self._fetch_all_jobs(
                candidate_profile=profile,
                search_keywords=search_keywords,
                preferred_locations=preferred_locations or [],
                work_modes=work_modes or [],
                job_types=job_types or [],
                limit=limit_per_provider,
            )

            total_jobs_fetched = sum(
                len(jobs) for jobs in raw_jobs_by_provider.values()
            )

            normalized_jobs = self._normalize_jobs(raw_jobs_by_provider)
            unique_jobs = self._deduplicate_jobs(normalized_jobs)

            user_profile = self._to_user_profile(profile)
            matcher_profile = self._to_matcher_profile(profile)

            eligible_jobs = self._filter_eligible_jobs(unique_jobs, user_profile)
            ranked_jobs = self._score_and_rank_jobs(eligible_jobs, matcher_profile)

            self._persist_jobs(ranked_jobs, run.id)

            duration_ms = int((time.monotonic() - start_time) * 1000)
            self._complete_discovery_run(
                run=run,
                providers_used=list(raw_jobs_by_provider.keys()),
                total_jobs_fetched=total_jobs_fetched,
                total_unique_jobs=len(unique_jobs),
                total_eligible_jobs=len(eligible_jobs),
                ranked_jobs=ranked_jobs,
                duration_ms=duration_ms,
            )
        except Exception as exc:
            self._fail_discovery_run(run)
            logger.error("Discovery run %s failed: %s", run.id, exc)
            raise JobDiscoveryError(f"Job discovery pipeline failed: {exc}") from exc

        return run

    def _create_discovery_run(self) -> DiscoveryRun:
        run = DiscoveryRun(status=STATUS_RUNNING)

        try:
            self._db.add(run)
            self._db.commit()
            self._db.refresh(run)
        except Exception as exc:
            self._db.rollback()
            logger.error("Failed to create discovery run: %s", exc)
            raise JobDiscoveryError("Failed to create discovery run") from exc

        return run

    def _complete_discovery_run(
        self,
        run: DiscoveryRun,
        providers_used: list[str],
        total_jobs_fetched: int,
        total_unique_jobs: int,
        total_eligible_jobs: int,
        ranked_jobs: list[dict[str, Any]],
        duration_ms: int,
    ) -> None:
        average_match_score = self._compute_average_match_score(ranked_jobs)

        run.completed_at = datetime.now(timezone.utc)
        run.providers_used = providers_used
        run.total_jobs_fetched = total_jobs_fetched
        run.total_unique_jobs = total_unique_jobs
        run.total_eligible_jobs = total_eligible_jobs
        run.average_match_score = average_match_score
        run.duration_ms = duration_ms
        run.status = STATUS_COMPLETED

        try:
            self._db.commit()
            self._db.refresh(run)
        except Exception as exc:
            self._db.rollback()
            logger.error("Failed to finalize discovery run %s: %s", run.id, exc)
            raise JobDiscoveryError("Failed to finalize discovery run") from exc

    def _fail_discovery_run(self, run: DiscoveryRun) -> None:
        try:
            run.status = STATUS_FAILED
            run.completed_at = datetime.now(timezone.utc)
            self._db.commit()
        except Exception as exc:
            self._db.rollback()
            logger.error("Failed to mark discovery run %s as failed: %s", run.id, exc)

    def _compute_average_match_score(self, ranked_jobs: list[dict[str, Any]]) -> float | None:
        scores = [
            float(job["match"].overall_match)
            for job in ranked_jobs
            if job.get("match") is not None
        ]

        if not scores:
            return None

        return float(round(sum(scores) / len(scores), 2))

    def _persist_jobs(self, ranked_jobs: list[dict[str, Any]], discovery_run_id: uuid.UUID) -> None:
        try:
            for ranked_job in ranked_jobs:
                match_result: MatchResult | None = ranked_job.get("match")

                posted_val = ranked_job.get("posted_date")
                if isinstance(posted_val, str):
                    try:
                        posted_val = datetime.fromisoformat(posted_val.replace("Z", "+00:00"))
                    except Exception:
                        posted_val = None
                elif not isinstance(posted_val, datetime):
                    posted_val = None

                is_live_val = bool(ranked_job.get("is_live") or ranked_job.get("isLive", False))
                raw_title = str(ranked_job.get("title") or "Untitled")
                raw_company = str(ranked_job.get("company") or "Unknown")
                raw_loc = str(ranked_job.get("location")) if ranked_job.get("location") else None
                raw_url = str(ranked_job.get("job_url")) if ranked_job.get("job_url") else None
                raw_source = str(ranked_job.get("source") or "direct")
                raw_emp = str(ranked_job.get("employment_type") or "Full-time")

                job = Job(
                    title=raw_title[:255],
                    company=raw_company[:255],
                    location=raw_loc[:255] if raw_loc else None,
                    description=ranked_job.get("description"),
                    url=raw_url[:1000] if raw_url else None,
                    source=raw_source[:100],
                    posted_at=posted_val,
                    provider=raw_source[:100],
                    match_score=float(match_result.overall_match) if match_result else None,
                    recommendation_reason=match_result.recommendation if match_result else None,
                    is_live=is_live_val,
                    experience_min=int(ranked_job.get("experience_min") or 0) if ranked_job.get("experience_min") is not None else 0,
                    experience_max=int(ranked_job.get("experience_max") or 2) if ranked_job.get("experience_max") is not None else 2,
                    salary_min=int(ranked_job.get("salary_min") or 0) if ranked_job.get("salary_min") is not None else 0,
                    salary_max=int(ranked_job.get("salary_max") or 0) if ranked_job.get("salary_max") is not None else 0,
                    employment_type=raw_emp[:100],
                    discovery_run_id=discovery_run_id,
                )
                self._db.add(job)

            self._db.commit()
        except Exception as exc:
            self._db.rollback()
            logger.error("Failed to persist discovered jobs: %s", exc)
            raise JobDiscoveryError("Failed to persist discovered jobs") from exc

    def _ensure_candidate_profile(
        self,
        search_keywords: list[str],
        preferred_locations: list[str] | None = None,
        work_modes: list[str] | None = None,
        job_types: list[str] | None = None,
    ) -> Profile:
        import re

        statement = (
            select(Resume)
            .where(Resume.is_active == True)
            .order_by(Resume.created_at.desc())
            .limit(1)
        )
        active_resume = self._db.execute(statement).scalar_one_or_none()

        full_name = "Candidate"
        email = "candidate@example.com"
        phone = None
        skills = [
            "Python",
            "FastAPI",
            "TypeScript",
            "React",
            "PostgreSQL",
            "REST APIs",
            "Docker",
            "Git",
            "RAG",
            "FAISS",
            "Linux",
        ]
        experience_years = 0.0

        if active_resume and active_resume.parsed_text:
            text = active_resume.parsed_text
            lines = [line.strip() for line in text.split("\n") if line.strip()]
            if lines and len(lines[0]) < 60:
                full_name = lines[0]

            email_match = re.search(r"[\w\.-]+@[\w\.-]+\.\w+", text)
            if email_match:
                email = email_match.group(0)

            phone_match = re.search(r"(\+?\d[\d\s-]{8,15}\d)", text)
            if phone_match:
                phone = phone_match.group(0).strip()

            if active_resume.ats_analysis and isinstance(active_resume.ats_analysis, dict):
                ats_skills = active_resume.ats_analysis.get("skills")
                if isinstance(ats_skills, list) and ats_skills:
                    skills = ats_skills

            # Detect whether candidate is a fresher vs experienced
            text_lower = text.lower()
            is_student_or_fresher = any(
                term in text_lower for term in ["2026", "2025", "student", "graduate", "intern", "fresher", "b.tech"]
            )
            has_senior_exp = any(
                term in text_lower for term in ["years of experience", "lead engineer", "senior developer", "3+ years", "4+ years", "5+ years"]
            )
            if is_student_or_fresher and not has_senior_exp:
                experience_years = 0.0
            else:
                experience_years = 1.0

        profile = Profile(
            full_name=full_name,
            email=email,
            phone=phone,
            total_experience_years=experience_years,
            highest_degree="bachelor",
            preferred_roles=search_keywords or ["Backend Developer", "Software Engineer"],
            preferred_locations=preferred_locations or ["Hyderabad", "Bangalore", "Remote"],
            preferred_work_modes=work_modes or ["Hybrid", "Remote", "Onsite"],
            preferred_job_types=job_types or ["Full-time", "Internship"],
            skills=skills,
            expected_salary_min=600000,
            expected_salary_max=2500000,
            notice_period_days=0,
            visa_required=False,
            remote_only=False,
        )

        try:
            self._db.add(profile)
            self._db.commit()
            self._db.refresh(profile)
            logger.info("Auto-created profile for candidate %s (%s)", full_name, email)
        except Exception as exc:
            self._db.rollback()
            logger.warning("Failed to persist auto-created profile: %s", exc)
            existing = self._db.execute(select(Profile).limit(1)).scalar_one_or_none()
            if existing:
                return existing

        return profile

    def _fetch_jobs_from_provider(
        self,
        provider: BaseJobProvider,
        candidate_profile: Profile,
        search_keywords: list[str],
        preferred_locations: list[str],
        work_modes: list[str],
        job_types: list[str],
        limit: int,
    ) -> list[dict[str, Any]]:
        try:
            raw_jobs = provider.fetch_jobs(
                candidate_profile=self._profile_to_dict(candidate_profile),
                search_keywords=search_keywords,
                preferred_locations=preferred_locations,
                work_modes=work_modes,
                job_types=job_types,
                experience_years=candidate_profile.total_experience_years,
                limit=limit,
            )
        except JobProviderError as exc:
            logger.error(
                "Provider %s failed to fetch jobs: %s", provider.provider_name, exc
            )
            return []
        except Exception as exc:
            logger.error(
                "Unexpected error fetching jobs from provider %s: %s",
                provider.provider_name,
                exc,
            )
            return []

        logger.info(
            "Fetched %d raw jobs from provider %s",
            len(raw_jobs),
            provider.provider_name,
        )

        return raw_jobs

    def _fetch_all_jobs(
        self,
        candidate_profile: Profile,
        search_keywords: list[str],
        preferred_locations: list[str],
        work_modes: list[str],
        job_types: list[str],
        limit: int,
    ) -> dict[str, list[dict[str, Any]]]:
        raw_jobs_by_provider: dict[str, list[dict[str, Any]]] = {}
        enabled_providers = self._registry.get_enabled_providers()

        for provider in enabled_providers:
            raw_jobs = self._fetch_jobs_from_provider(
                provider=provider,
                candidate_profile=candidate_profile,
                search_keywords=search_keywords,
                preferred_locations=preferred_locations,
                work_modes=work_modes,
                job_types=job_types,
                limit=limit,
            )
            raw_jobs_by_provider[provider.provider_name] = raw_jobs

        total_fetched = sum(len(jobs) for jobs in raw_jobs_by_provider.values())
        logger.info(
            "Fetched %d total raw jobs from %d providers",
            total_fetched,
            len(enabled_providers),
        )

        return raw_jobs_by_provider

    def _normalize_jobs(
        self, raw_jobs_by_provider: dict[str, list[dict[str, Any]]]
    ) -> list[dict[str, Any]]:
        normalized_jobs: list[dict[str, Any]] = []

        for provider_name, raw_jobs in raw_jobs_by_provider.items():
            if not raw_jobs:
                continue

            try:
                normalized_jobs.extend(
                    self._normalizer.normalize(provider_name, raw_jobs)
                )
            except UnsupportedProviderError as exc:
                logger.warning("Skipping unsupported provider %s: %s", provider_name, exc)
            except NormalizationError as exc:
                logger.error("Normalization failed for provider %s: %s", provider_name, exc)

        return normalized_jobs

    def _deduplicate_jobs(self, normalized_jobs: list[dict[str, Any]]) -> list[dict[str, Any]]:
        try:
            return self._deduplicator.deduplicate(normalized_jobs)
        except DeduplicationError as exc:
            logger.error("Deduplication failed: %s", exc)
            return normalized_jobs

    def _is_senior_role(self, job: dict[str, Any]) -> bool:
        title_lower = (job.get("title") or "").lower()
        senior_keywords = [
            "senior", "sr.", "sr ", "lead", "tech lead", "team lead",
            "principal", "staff", "architect", "head of", "director", "manager", "vp "
        ]
        if any(k in title_lower for k in senior_keywords):
            return True
        exp_min = job.get("experience_min")
        if exp_min is not None and exp_min >= 4:
            return True
        return False

    def _filter_eligible_jobs(
        self, jobs: list[dict[str, Any]], user_profile: UserProfile
    ) -> list[dict[str, Any]]:
        eligible_jobs: list[dict[str, Any]] = []
        user_skills_lower = {s.lower() for s in user_profile.skills}
        is_candidate_fresher = user_profile.is_fresher or user_profile.years_of_experience <= 1.0

        for job in jobs:
            # Strictly reject Senior / Lead / Principal / Architect roles for freshers
            if is_candidate_fresher and self._is_senior_role(job):
                continue

            job_requirements = self._to_job_requirements(job)

            try:
                result = self._eligibility_service.evaluate(user_profile, job_requirements)
            except Exception as exc:
                logger.error("Eligibility evaluation failed for job %s: %s", job.get("title"), exc)
                continue

            if result.eligible:
                eligible_jobs.append(job)
                continue

            # Also qualify jobs where the only gap is non-critical skills/experience/location,
            # as long as there is tech overlap. The Matcher will score them accurately.
            non_critical_rules = {"skills", "experience", "location"}
            only_non_critical = all(rule in non_critical_rules for rule in result.failed_rules)
            job_skills = {s.lower() for s in (job.get("skills") or [])}
            has_overlap = bool(user_skills_lower.intersection(job_skills)) if job_skills else True

            if only_non_critical and has_overlap:
                eligible_jobs.append(job)

        # Ensure we maintain a rich pool of recommendations (aim for 100+ jobs)
        if len(eligible_jobs) < 100 and jobs:
            seen_urls = {j.get("job_url") for j in eligible_jobs}
            for job in jobs:
                if is_candidate_fresher and self._is_senior_role(job):
                    continue
                if job.get("job_url") not in seen_urls:
                    eligible_jobs.append(job)
                    seen_urls.add(job.get("job_url"))
                if len(eligible_jobs) >= 220:
                    break

        logger.info(
            "Eligibility filtering: %d of %d jobs qualified for scoring",
            len(eligible_jobs),
            len(jobs),
        )

        return eligible_jobs

    def _score_and_rank_jobs(
        self, jobs: list[dict[str, Any]], matcher_profile: MatcherProfile
    ) -> list[dict[str, Any]]:
        scored_jobs: list[tuple[dict[str, Any], MatchResult]] = []

        for job in jobs:
            matcher_job = self._to_matcher_job(job)
            match_result = self._matcher.match(matcher_profile, matcher_job)
            scored_jobs.append((job, match_result))

        scored_jobs.sort(
            key=lambda pair: (
                1 if (pair[0].get("is_live") or pair[0].get("isLive")) else 0,
                pair[1].overall_match,
            ),
            reverse=True,
        )

        ranked_jobs: list[dict[str, Any]] = []
        for job, match_result in scored_jobs:
            ranked_job = dict(job)
            ranked_job["match"] = match_result
            ranked_jobs.append(ranked_job)

        return ranked_jobs

    def _profile_to_dict(self, profile: Profile) -> dict[str, Any]:
        return {
            "full_name": profile.full_name,
            "email": profile.email,
            "skills": profile.skills or [],
            "total_experience_years": profile.total_experience_years,
            "highest_degree": profile.highest_degree,
            "preferred_locations": profile.preferred_locations or [],
        }

    def _to_user_profile(self, profile: Profile) -> UserProfile:
        exp = profile.total_experience_years
        exp_float = float(exp) if exp is not None else 0.0
        return UserProfile(
            years_of_experience=exp_float,
            skills=profile.skills or [],
            highest_degree=profile.highest_degree or "",
            preferred_locations=self._to_location_preferences(profile.preferred_locations),
            employment_preference=self._to_employment_type(
                profile.preferred_job_types[0] if profile.preferred_job_types else None
            ),
            expected_salary_min=int(profile.expected_salary_min) if profile.expected_salary_min is not None else None,
            expected_salary_max=int(profile.expected_salary_max) if profile.expected_salary_max is not None else None,
            notice_period_days=profile.notice_period_days,
            visa_required=profile.visa_required,
            remote_only=profile.remote_only,
            is_fresher=exp_float <= 1.0,
        )

    def _to_matcher_profile(self, profile: Profile) -> MatcherProfile:
        preferred_locations = profile.preferred_locations or []
        preferred_work_modes = profile.preferred_work_modes or []
        exp = profile.total_experience_years

        return MatcherProfile(
            skills=profile.skills or [],
            years_of_experience=float(exp) if exp is not None else 0.0,
            highest_degree=profile.highest_degree,
            preferred_location=preferred_locations[0] if preferred_locations else None,
            employment_preference=(
                profile.preferred_job_types[0] if profile.preferred_job_types else None
            ),
            expected_salary_min=int(profile.expected_salary_min) if profile.expected_salary_min is not None else None,
            expected_salary_max=int(profile.expected_salary_max) if profile.expected_salary_max is not None else None,
            preferred_work_mode=preferred_work_modes[0] if preferred_work_modes else None,
            remote_only=profile.remote_only,
        )

    def _to_job_requirements(self, job: dict[str, Any]) -> JobRequirements:
        exp_min = job.get("experience_min")
        sal_min = job.get("salary_min")
        sal_max = job.get("salary_max")
        return JobRequirements(
            title=job.get("title") or "Untitled",
            company=job.get("company") or "Unknown",
            description=job.get("description") or "",
            required_skills=job.get("skills") or [],
            preferred_skills=[],
            min_experience_years=float(exp_min) if exp_min is not None else None,
            employment_type=self._to_employment_type(job.get("employment_type")),
            location=self._to_location_preference(job.get("work_mode")),
            salary_min=int(sal_min) if sal_min is not None else None,
            salary_max=int(sal_max) if sal_max is not None else None,
            notice_period_days_allowed=None,
            visa_sponsorship_available=None,
            is_fresher_friendly=job.get("is_fresher_friendly"),
        )

    def _to_matcher_job(self, job: dict[str, Any]) -> MatcherJob:
        exp_min = job.get("experience_min")
        sal_min = job.get("salary_min")
        sal_max = job.get("salary_max")
        return MatcherJob(
            required_skills=job.get("skills") or [],
            preferred_skills=[],
            min_experience_years=float(exp_min) if exp_min is not None else None,
            required_degree=None,
            location=job.get("location"),
            employment_type=job.get("employment_type"),
            salary_min=int(sal_min) if sal_min is not None else None,
            salary_max=int(sal_max) if sal_max is not None else None,
            work_mode=job.get("work_mode"),
        )

    def _to_employment_type(self, value: str | None) -> EmploymentType | None:
        if not value:
            return None

        normalized_value = value.strip().lower().replace("-", "_").replace(" ", "_")

        try:
            return EmploymentType(normalized_value)
        except ValueError:
            return None

    def _to_location_preference(self, work_mode: str | None) -> LocationPreference | None:
        if not work_mode:
            return None

        normalized_value = work_mode.strip().lower()

        if normalized_value == "remote":
            return LocationPreference.REMOTE
        if normalized_value == "hybrid":
            return LocationPreference.HYBRID
        if normalized_value == "on-site":
            return LocationPreference.ONSITE

        return None

    def _to_location_preferences(
        self, preferred_locations: list[str] | None
    ) -> list[LocationPreference]:
        if not preferred_locations:
            return []

        resolved: list[LocationPreference] = []
        for location in preferred_locations:
            preference = self._to_location_preference(location)
            if preference is not None:
                resolved.append(preference)

        return resolved