import logging
from dataclasses import dataclass, field
from enum import Enum

logger = logging.getLogger(__name__)


class EmploymentType(str, Enum):
    FULL_TIME = "full_time"
    PART_TIME = "part_time"
    INTERNSHIP = "internship"
    CONTRACT = "contract"


class LocationPreference(str, Enum):
    REMOTE = "remote"
    ONSITE = "onsite"
    HYBRID = "hybrid"
    ANY = "any"


class EligibilityError(Exception):
    pass


class ProfileValidationError(EligibilityError):
    pass


class JobValidationError(EligibilityError):
    pass


@dataclass
class UserProfile:
    years_of_experience: float
    skills: list[str]
    highest_degree: str
    graduation_year: int | None = None
    preferred_locations: list[LocationPreference] = field(default_factory=list)
    employment_preference: EmploymentType | None = None
    work_authorization: str | None = None
    cgpa: float | None = None
    expected_salary_min: int | None = None
    expected_salary_max: int | None = None
    notice_period_days: int | None = None
    visa_required: bool = False
    remote_only: bool = False
    is_fresher: bool = False


@dataclass
class JobRequirements:
    title: str
    company: str
    description: str
    required_skills: list[str] = field(default_factory=list)
    preferred_skills: list[str] = field(default_factory=list)
    min_experience_years: float | None = None
    required_degree: str | None = None
    employment_type: EmploymentType | None = None
    location: LocationPreference | None = None
    salary: str | None = None
    salary_min: int | None = None
    salary_max: int | None = None
    required_work_authorization: str | None = None
    notice_period_days_allowed: int | None = None
    visa_sponsorship_available: bool | None = None
    is_fresher_friendly: bool | None = None


@dataclass
class EligibilityResult:
    eligible: bool
    hard_failures: list[str]
    warnings: list[str]
    matched_skills: list[str]
    missing_required_skills: list[str]
    missing_preferred_skills: list[str]
    eligibility_reasons: list[str]
    passed_rules: list[str] = field(default_factory=list)
    failed_rules: list[str] = field(default_factory=list)
    score_breakdown: dict[str, bool] = field(default_factory=dict)


@dataclass
class EligibilityStats:
    accepted: int
    rejected: int
    acceptance_rate: float


DEGREE_HIERARCHY: dict[str, int] = {
    "high_school": 0,
    "diploma": 1,
    "associate": 2,
    "bachelor": 3,
    "master": 4,
    "phd": 5,
}

MANDATORY_PROFILE_FIELDS = ("years_of_experience", "skills", "highest_degree")


class EligibilityService:
    def evaluate(self, profile: UserProfile, job: JobRequirements) -> EligibilityResult:
        """Evaluate whether a candidate profile is eligible for a job.

        Preserves the original public API: takes a UserProfile and a
        JobRequirements instance, returns an EligibilityResult.

        Raises:
            ProfileValidationError: If the profile is missing mandatory
                information required to perform evaluation.
            JobValidationError: If the job object is invalid.
        """
        self._validate_profile(profile)
        self._validate_job(job)

        hard_failures: list[str] = []
        warnings: list[str] = []
        eligibility_reasons: list[str] = []
        passed_rules: list[str] = []
        failed_rules: list[str] = []
        score_breakdown: dict[str, bool] = {}

        normalized_user_skills = self._normalize_skills(profile.skills)

        matched_skills, missing_required_skills = self._match_skills(
            normalized_user_skills, job.required_skills
        )
        _, missing_preferred_skills = self._match_skills(
            normalized_user_skills, job.preferred_skills
        )

        if missing_required_skills:
            message = f"Missing required skills: {', '.join(missing_required_skills)}"
            hard_failures.append(message)
            failed_rules.append("skills")
            score_breakdown["skills"] = False
        else:
            passed_rules.append("skills")
            score_breakdown["skills"] = True

        if missing_preferred_skills:
            warnings.append(
                f"Missing preferred skills: {', '.join(missing_preferred_skills)}"
            )

        self._check_experience(profile, job, hard_failures, passed_rules, failed_rules, score_breakdown)
        self._check_degree(profile, job, hard_failures, passed_rules, failed_rules, score_breakdown)
        self._check_location(profile, job, hard_failures, passed_rules, failed_rules, score_breakdown)
        self._check_employment_type(profile, job, hard_failures, passed_rules, failed_rules, score_breakdown)
        self._check_work_authorization(profile, job, hard_failures, passed_rules, failed_rules, score_breakdown)
        self._check_salary(profile, job, hard_failures, warnings, passed_rules, failed_rules, score_breakdown)
        self._check_notice_period(profile, job, warnings, passed_rules, failed_rules, score_breakdown)
        self._check_visa(profile, job, hard_failures, passed_rules, failed_rules, score_breakdown)
        self._check_fresher(profile, job, warnings, passed_rules, failed_rules, score_breakdown)

        eligible = len(hard_failures) == 0

        if eligible:
            eligibility_reasons.append("All hard requirements satisfied")
        else:
            eligibility_reasons.extend(hard_failures)

        if eligible:
            logger.info("Job accepted: %s at %s", job.title, job.company)
        else:
            logger.info(
                "Job rejected: %s at %s | reasons: %s",
                job.title,
                job.company,
                "; ".join(hard_failures),
            )

        return EligibilityResult(
            eligible=eligible,
            hard_failures=hard_failures,
            warnings=warnings,
            matched_skills=matched_skills,
            missing_required_skills=missing_required_skills,
            missing_preferred_skills=missing_preferred_skills,
            eligibility_reasons=eligibility_reasons,
            passed_rules=passed_rules,
            failed_rules=failed_rules,
            score_breakdown=score_breakdown,
        )

    def evaluate_batch(
        self, profile: UserProfile, jobs: list[JobRequirements]
    ) -> tuple[list[EligibilityResult], EligibilityStats]:
        """Evaluate eligibility for a batch of jobs and return statistics."""
        results: list[EligibilityResult] = []
        accepted = 0
        rejected = 0

        for job in jobs:
            result = self.evaluate(profile, job)
            results.append(result)
            if result.eligible:
                accepted += 1
            else:
                rejected += 1

        total = accepted + rejected
        acceptance_rate = round((accepted / total) * 100, 2) if total > 0 else 0.0

        stats = EligibilityStats(
            accepted=accepted, rejected=rejected, acceptance_rate=acceptance_rate
        )

        logger.info(
            "Eligibility batch complete: accepted=%d, rejected=%d, acceptance_rate=%.2f%%",
            stats.accepted,
            stats.rejected,
            stats.acceptance_rate,
        )

        return results, stats

    def _validate_profile(self, profile: UserProfile) -> None:
        """Validate that the candidate profile has mandatory information."""
        if profile is None:
            raise ProfileValidationError("Profile must not be None")

        if profile.years_of_experience is None:
            raise ProfileValidationError("Profile is missing years_of_experience")

        if not profile.skills:
            raise ProfileValidationError("Profile is missing skills")

        if not profile.highest_degree:
            raise ProfileValidationError("Profile is missing highest_degree")

    def _validate_job(self, job: JobRequirements) -> None:
        """Validate that the job object has the minimum required fields."""
        if job is None:
            raise JobValidationError("Job must not be None")

        if not job.title:
            raise JobValidationError("Job is missing a title")

        if not job.company:
            raise JobValidationError("Job is missing a company")

    def _normalize_skills(self, skills: list[str]) -> set[str]:
        return {skill.strip().lower() for skill in skills if skill.strip()}

    def _match_skills(
        self, user_skills: set[str], required_skills: list[str]
    ) -> tuple[list[str], list[str]]:
        matched: list[str] = []
        missing: list[str] = []

        for skill in required_skills:
            normalized_skill = skill.strip().lower()
            if not normalized_skill:
                continue
            if normalized_skill in user_skills:
                matched.append(skill)
            else:
                missing.append(skill)

        return matched, missing

    def _check_experience(
        self,
        profile: UserProfile,
        job: JobRequirements,
        hard_failures: list[str],
        passed_rules: list[str],
        failed_rules: list[str],
        score_breakdown: dict[str, bool],
    ) -> None:
        if job.min_experience_years is None:
            return

        if profile.years_of_experience < job.min_experience_years:
            hard_failures.append(
                f"Requires {job.min_experience_years}+ years of experience, "
                f"user has {profile.years_of_experience} years"
            )
            failed_rules.append("experience")
            score_breakdown["experience"] = False
        else:
            passed_rules.append("experience")
            score_breakdown["experience"] = True

    def _check_degree(
        self,
        profile: UserProfile,
        job: JobRequirements,
        hard_failures: list[str],
        passed_rules: list[str],
        failed_rules: list[str],
        score_breakdown: dict[str, bool],
    ) -> None:
        if not job.required_degree:
            return

        required_level = DEGREE_HIERARCHY.get(job.required_degree.strip().lower())
        user_level = DEGREE_HIERARCHY.get(profile.highest_degree.strip().lower())

        if required_level is None or user_level is None:
            return

        if user_level < required_level:
            hard_failures.append(
                f"Requires {job.required_degree} degree, user has {profile.highest_degree}"
            )
            failed_rules.append("degree")
            score_breakdown["degree"] = False
        else:
            passed_rules.append("degree")
            score_breakdown["degree"] = True

    def _check_location(
        self,
        profile: UserProfile,
        job: JobRequirements,
        hard_failures: list[str],
        passed_rules: list[str],
        failed_rules: list[str],
        score_breakdown: dict[str, bool],
    ) -> None:
        if job.location is None:
            return

        if profile.remote_only and job.location != LocationPreference.REMOTE:
            hard_failures.append(
                f"User requires remote-only work, job location is {job.location.value}"
            )
            failed_rules.append("location")
            score_breakdown["location"] = False
            return

        if not profile.preferred_locations:
            passed_rules.append("location")
            score_breakdown["location"] = True
            return

        if LocationPreference.ANY in profile.preferred_locations:
            passed_rules.append("location")
            score_breakdown["location"] = True
            return

        if job.location not in profile.preferred_locations:
            hard_failures.append(
                f"Job location ({job.location.value}) does not match user's "
                f"preferred locations "
                f"({', '.join(loc.value for loc in profile.preferred_locations)})"
            )
            failed_rules.append("location")
            score_breakdown["location"] = False
        else:
            passed_rules.append("location")
            score_breakdown["location"] = True

    def _check_employment_type(
        self,
        profile: UserProfile,
        job: JobRequirements,
        hard_failures: list[str],
        passed_rules: list[str],
        failed_rules: list[str],
        score_breakdown: dict[str, bool],
    ) -> None:
        if profile.employment_preference is None or job.employment_type is None:
            return

        if profile.employment_preference != job.employment_type:
            hard_failures.append(
                f"Job employment type ({job.employment_type.value}) does not "
                f"match user's preference ({profile.employment_preference.value})"
            )
            failed_rules.append("employment_type")
            score_breakdown["employment_type"] = False
        else:
            passed_rules.append("employment_type")
            score_breakdown["employment_type"] = True

    def _check_work_authorization(
        self,
        profile: UserProfile,
        job: JobRequirements,
        hard_failures: list[str],
        passed_rules: list[str],
        failed_rules: list[str],
        score_breakdown: dict[str, bool],
    ) -> None:
        if not job.required_work_authorization:
            return

        if not profile.work_authorization:
            hard_failures.append(
                f"Job requires work authorization "
                f"({job.required_work_authorization}), user has none on file"
            )
            failed_rules.append("work_authorization")
            score_breakdown["work_authorization"] = False
            return

        if profile.work_authorization.strip().lower() != job.required_work_authorization.strip().lower():
            hard_failures.append(
                f"Job requires work authorization "
                f"({job.required_work_authorization}), user has "
                f"({profile.work_authorization})"
            )
            failed_rules.append("work_authorization")
            score_breakdown["work_authorization"] = False
        else:
            passed_rules.append("work_authorization")
            score_breakdown["work_authorization"] = True

    def _check_salary(
        self,
        profile: UserProfile,
        job: JobRequirements,
        hard_failures: list[str],
        warnings: list[str],
        passed_rules: list[str],
        failed_rules: list[str],
        score_breakdown: dict[str, bool],
    ) -> None:
        if profile.expected_salary_min is None or job.salary_max is None:
            return

        if profile.expected_salary_min > job.salary_max:
            overage_ratio = profile.expected_salary_min / job.salary_max
            if overage_ratio > 1.5:
                hard_failures.append(
                    f"Expected salary ({profile.expected_salary_min}) greatly "
                    f"exceeds job's maximum salary ({job.salary_max})"
                )
                failed_rules.append("salary")
                score_breakdown["salary"] = False
                return

            warnings.append(
                f"Expected salary ({profile.expected_salary_min}) exceeds "
                f"job's maximum salary ({job.salary_max})"
            )

        passed_rules.append("salary")
        score_breakdown["salary"] = True

    def _check_notice_period(
        self,
        profile: UserProfile,
        job: JobRequirements,
        warnings: list[str],
        passed_rules: list[str],
        failed_rules: list[str],
        score_breakdown: dict[str, bool],
    ) -> None:
        if profile.notice_period_days is None or job.notice_period_days_allowed is None:
            return

        if profile.notice_period_days > job.notice_period_days_allowed:
            warnings.append(
                f"User's notice period ({profile.notice_period_days} days) "
                f"exceeds job's allowed notice period "
                f"({job.notice_period_days_allowed} days)"
            )

        passed_rules.append("notice_period")
        score_breakdown["notice_period"] = True

    def _check_visa(
        self,
        profile: UserProfile,
        job: JobRequirements,
        hard_failures: list[str],
        passed_rules: list[str],
        failed_rules: list[str],
        score_breakdown: dict[str, bool],
    ) -> None:
        if not profile.visa_required:
            return

        if job.visa_sponsorship_available is False:
            hard_failures.append("User requires visa sponsorship, job does not offer it")
            failed_rules.append("visa")
            score_breakdown["visa"] = False
        else:
            passed_rules.append("visa")
            score_breakdown["visa"] = True

    def _check_fresher(
        self,
        profile: UserProfile,
        job: JobRequirements,
        warnings: list[str],
        passed_rules: list[str],
        failed_rules: list[str],
        score_breakdown: dict[str, bool],
    ) -> None:
        if not profile.is_fresher:
            return

        if job.is_fresher_friendly is False:
            warnings.append("Job is not marked as fresher-friendly")

        passed_rules.append("fresher_friendly")
        score_breakdown["fresher_friendly"] = True