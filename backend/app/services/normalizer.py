import logging
from typing import Any

logger = logging.getLogger(__name__)

WORK_MODE_REMOTE = "Remote"
WORK_MODE_HYBRID = "Hybrid"
WORK_MODE_ONSITE = "On-site"

EMPLOYMENT_TYPE_FULL_TIME = "Full-time"
EMPLOYMENT_TYPE_INTERNSHIP = "Internship"
EMPLOYMENT_TYPE_CONTRACT = "Contract"
EMPLOYMENT_TYPE_PART_TIME = "Part-time"

WORK_MODE_ALIASES: dict[str, str] = {
    "remote": WORK_MODE_REMOTE,
    "work from home": WORK_MODE_REMOTE,
    "wfh": WORK_MODE_REMOTE,
    "hybrid": WORK_MODE_HYBRID,
    "onsite": WORK_MODE_ONSITE,
    "on-site": WORK_MODE_ONSITE,
    "on site": WORK_MODE_ONSITE,
    "in office": WORK_MODE_ONSITE,
    "in-office": WORK_MODE_ONSITE,
}

EMPLOYMENT_TYPE_ALIASES: dict[str, str] = {
    "full time": EMPLOYMENT_TYPE_FULL_TIME,
    "full-time": EMPLOYMENT_TYPE_FULL_TIME,
    "fulltime": EMPLOYMENT_TYPE_FULL_TIME,
    "internship": EMPLOYMENT_TYPE_INTERNSHIP,
    "intern": EMPLOYMENT_TYPE_INTERNSHIP,
    "contract": EMPLOYMENT_TYPE_CONTRACT,
    "contractual": EMPLOYMENT_TYPE_CONTRACT,
    "part time": EMPLOYMENT_TYPE_PART_TIME,
    "part-time": EMPLOYMENT_TYPE_PART_TIME,
    "parttime": EMPLOYMENT_TYPE_PART_TIME,
}

UNIFIED_SCHEMA_FIELDS: list[str] = [
    "source",
    "title",
    "company",
    "company_logo",
    "location",
    "salary_min",
    "salary_max",
    "salary_currency",
    "experience_min",
    "experience_max",
    "employment_type",
    "work_mode",
    "skills",
    "description",
    "job_url",
    "company_url",
    "posted_date",
    "application_deadline",
    "is_remote",
    "is_hybrid",
    "is_fresher_friendly",
    "is_live",
    "provider_job_id",
]

LINKEDIN_PROVIDER = "linkedin"
NAUKRI_PROVIDER = "naukri"


class NormalizationError(Exception):
    pass


class UnsupportedProviderError(Exception):
    pass


class JobNormalizer:
    """Normalizes raw job data from multiple providers into a unified schema."""

    def normalize(self, provider_name: str, raw_jobs: list[dict[str, Any]]) -> list[dict[str, Any]]:
        """Normalize a list of raw jobs from a given provider.

        Args:
            provider_name: The name of the provider the raw jobs came from
                (e.g. "linkedin", "naukri").
            raw_jobs: The raw job records returned by that provider.

        Returns:
            A list of normalized job dictionaries following the unified
            internal schema.

        Raises:
            UnsupportedProviderError: If the provider is not supported.
        """
        normalizer_method = self._resolve_normalizer(provider_name)

        normalized_jobs: list[dict[str, Any]] = []
        skipped_count = 0

        for raw_job in raw_jobs:
            try:
                normalized_job = normalizer_method(raw_job)
                normalized_jobs.append(normalized_job)
            except NormalizationError as exc:
                skipped_count += 1
                logger.warning("Skipped invalid job from %s: %s", provider_name, exc)

        logger.info(
            "Normalized %d jobs from %s (%d skipped)",
            len(normalized_jobs),
            provider_name,
            skipped_count,
        )

        return normalized_jobs

    def _resolve_normalizer(self, provider_name: str):
        normalized_provider_name = provider_name.strip().lower()

        if normalized_provider_name == LINKEDIN_PROVIDER:
            return self.normalize_linkedin
        if normalized_provider_name == NAUKRI_PROVIDER:
            return self.normalize_naukri

        logger.error("Unsupported provider: %s", provider_name)
        raise UnsupportedProviderError(f"Unsupported provider: {provider_name}")

    def normalize_linkedin(self, raw_job: dict[str, Any]) -> dict[str, Any]:
        """Normalize a single raw LinkedIn job into the unified schema."""
        if not raw_job:
            raise NormalizationError("Raw LinkedIn job is empty")

        work_mode = self._normalize_work_mode(raw_job.get("workplaceType"))
        employment_type = self._normalize_employment_type(raw_job.get("employmentType"))

        return {
            "source": self._normalize_text(raw_job.get("source")) or "linkedin",
            "title": self._normalize_text(raw_job.get("title")),
            "company": self._normalize_text(raw_job.get("companyName")),
            "company_logo": self._normalize_text(raw_job.get("companyLogoUrl")),
            "location": self._normalize_text(raw_job.get("location")),
            "salary_min": raw_job.get("salaryMin"),
            "salary_max": raw_job.get("salaryMax"),
            "salary_currency": self._normalize_text(raw_job.get("salaryCurrency")),
            "experience_min": raw_job.get("experienceMin"),
            "experience_max": raw_job.get("experienceMax"),
            "employment_type": employment_type,
            "work_mode": work_mode,
            "skills": self._normalize_skills(raw_job.get("skills")),
            "description": self._normalize_text(raw_job.get("description")),
            "job_url": self._normalize_text(raw_job.get("jobUrl")),
            "company_url": self._normalize_text(raw_job.get("companyUrl")),
            "posted_date": raw_job.get("postedDate"),
            "application_deadline": raw_job.get("applicationDeadline"),
            "is_remote": work_mode == WORK_MODE_REMOTE,
            "is_hybrid": work_mode == WORK_MODE_HYBRID,
            "is_fresher_friendly": bool(raw_job.get("fresherFriendly", False)),
            "is_live": bool(raw_job.get("isLive", False)),
            "provider_job_id": self._normalize_text(raw_job.get("jobId")),
        }

    def normalize_naukri(self, raw_job: dict[str, Any]) -> dict[str, Any]:
        """Normalize a single raw Naukri job into the unified schema."""
        if not raw_job:
            raise NormalizationError("Raw Naukri job is empty")

        work_mode = self._normalize_work_mode(raw_job.get("work_mode"))
        employment_type = self._normalize_employment_type(raw_job.get("job_type"))

        return {
            "source": self._normalize_text(raw_job.get("source")) or "naukri",
            "title": self._normalize_text(raw_job.get("job_title")),
            "company": self._normalize_text(raw_job.get("company_name")),
            "company_logo": self._normalize_text(raw_job.get("company_logo")),
            "location": self._normalize_text(raw_job.get("job_location")),
            "salary_min": raw_job.get("min_salary"),
            "salary_max": raw_job.get("max_salary"),
            "salary_currency": self._normalize_text(raw_job.get("salary_currency")),
            "experience_min": raw_job.get("min_experience"),
            "experience_max": raw_job.get("max_experience"),
            "employment_type": employment_type,
            "work_mode": work_mode,
            "skills": self._normalize_skills(raw_job.get("key_skills")),
            "description": self._normalize_text(raw_job.get("job_description")),
            "job_url": self._normalize_text(raw_job.get("job_url")),
            "company_url": self._normalize_text(raw_job.get("company_url")),
            "posted_date": raw_job.get("posted_date"),
            "application_deadline": raw_job.get("application_deadline"),
            "is_remote": work_mode == WORK_MODE_REMOTE,
            "is_hybrid": work_mode == WORK_MODE_HYBRID,
            "is_fresher_friendly": bool(raw_job.get("is_fresher_friendly", False)),
            "is_live": bool(raw_job.get("isLive", False)),
            "provider_job_id": self._normalize_text(raw_job.get("job_id")),
        }

    def _normalize_text(self, value: Any) -> str | None:
        if value is None:
            return None
        text = str(value).strip()
        return text if text else None

    def _normalize_skills(self, skills: Any) -> list[str]:
        if not skills:
            return []

        if isinstance(skills, str):
            skill_list = [skill.strip() for skill in skills.split(",")]
        elif isinstance(skills, list):
            skill_list = [str(skill).strip() for skill in skills]
        else:
            return []

        seen: set[str] = set()
        unique_skills: list[str] = []
        for skill in skill_list:
            if not skill:
                continue
            normalized_skill = skill.lower()
            if normalized_skill in seen:
                continue
            seen.add(normalized_skill)
            unique_skills.append(skill)

        return unique_skills

    def _normalize_work_mode(self, value: Any) -> str | None:
        if value is None:
            return None
        normalized_value = str(value).strip().lower()
        return WORK_MODE_ALIASES.get(normalized_value)

    def _normalize_employment_type(self, value: Any) -> str | None:
        if value is None:
            return None
        normalized_value = str(value).strip().lower()
        return EMPLOYMENT_TYPE_ALIASES.get(normalized_value)