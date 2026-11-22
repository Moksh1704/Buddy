import logging
from dataclasses import dataclass, field

logger = logging.getLogger(__name__)

SKILL_ALIASES: dict[str, str] = {
    "fast api": "fastapi",
    "fastapi": "fastapi",
    "node": "node.js",
    "nodejs": "node.js",
    "node.js": "node.js",
    "js": "javascript",
    "javascript": "javascript",
    "postgres": "postgresql",
    "postgresql": "postgresql",
    "rest": "rest api",
    "rest api": "rest api",
    "reactjs": "react",
    "react.js": "react",
    "react": "react",
    "pytorch": "torch",
    "torch": "torch",
    "machine learning": "ml",
    "ml": "ml",
    "deep learning": "dl",
    "dl": "dl",
    "typescript": "typescript",
    "ts": "typescript",
    "py": "python",
    "python": "python",
    "k8s": "kubernetes",
    "kubernetes": "kubernetes",
    "ci/cd": "ci_cd",
    "cicd": "ci_cd",
    "aws": "aws",
    "gcp": "gcp",
    "azure": "azure",
    "docker": "docker",
    "sql": "sql",
    "nosql": "nosql",
    "mongodb": "mongodb",
    "mongo": "mongodb",
    "sqlalchemy": "sqlalchemy",
    "html": "html",
    "css": "css",
    "nextjs": "next.js",
    "next.js": "next.js",
    "vuejs": "vue",
    "vue.js": "vue",
    "vue": "vue",
}

WORK_MODE_REMOTE = "remote"
WORK_MODE_HYBRID = "hybrid"
WORK_MODE_ONSITE = "onsite"


@dataclass
class MatcherProfile:
    skills: list[str]
    years_of_experience: float
    highest_degree: str | None = None
    preferred_location: str | None = None
    employment_preference: str | None = None
    expected_salary_min: int | None = None
    expected_salary_max: int | None = None
    preferred_work_mode: str | None = None
    remote_only: bool = False


@dataclass
class MatcherJob:
    required_skills: list[str] = field(default_factory=list)
    preferred_skills: list[str] = field(default_factory=list)
    min_experience_years: float | None = None
    required_degree: str | None = None
    location: str | None = None
    employment_type: str | None = None
    salary_min: int | None = None
    salary_max: int | None = None
    work_mode: str | None = None


@dataclass
class MatchResult:
    overall_match: float
    required_skill_score: float
    preferred_skill_score: float
    experience_score: float
    education_score: float
    location_score: float
    matched_skills: list[str]
    missing_required_skills: list[str]
    missing_preferred_skills: list[str]
    extra_candidate_skills: list[str]
    salary_score: float = 100.0
    work_mode_score: float = 100.0
    strengths: list[str] = field(default_factory=list)
    weaknesses: list[str] = field(default_factory=list)
    recommendation: str = ""


DEGREE_HIERARCHY: dict[str, int] = {
    "high_school": 0,
    "diploma": 1,
    "associate": 2,
    "bachelor": 3,
    "master": 4,
    "phd": 5,
}

OVERALL_WEIGHTS: dict[str, float] = {
    "required_skill_score": 0.35,
    "preferred_skill_score": 0.15,
    "experience_score": 0.20,
    "salary_score": 0.10,
    "location_score": 0.10,
    "education_score": 0.05,
    "work_mode_score": 0.05,
}

RECOMMENDATION_EXCELLENT = "Excellent Match"
RECOMMENDATION_STRONG = "Strong Match"
RECOMMENDATION_GOOD = "Good Match"
RECOMMENDATION_AVERAGE = "Average Match"
RECOMMENDATION_POOR = "Poor Match"


class SkillMatcher:
    def normalize(self, skill: str) -> str:
        cleaned = skill.strip().lower()
        return SKILL_ALIASES.get(cleaned, cleaned)

    def normalize_set(self, skills: list[str]) -> dict[str, str]:
        normalized: dict[str, str] = {}
        for skill in skills:
            cleaned = skill.strip()
            if not cleaned:
                continue
            normalized[self.normalize(cleaned)] = cleaned
        return normalized


class Matcher:
    def __init__(self) -> None:
        self._skill_matcher = SkillMatcher()

    def match(self, profile: MatcherProfile, job: MatcherJob) -> MatchResult:
        candidate_normalized = self._skill_matcher.normalize_set(profile.skills)

        matched_required, missing_required, required_score = self._score_skills(
            candidate_normalized, job.required_skills
        )
        matched_preferred, missing_preferred, preferred_score = self._score_skills(
            candidate_normalized, job.preferred_skills
        )

        matched_skills = self._merge_unique(matched_required, matched_preferred)
        extra_candidate_skills = self._compute_extra_skills(
            candidate_normalized, job.required_skills, job.preferred_skills
        )

        experience_score = self._score_experience(profile, job)
        education_score = self._score_education(profile, job)
        location_score = self._score_location(profile, job)
        salary_score = self._score_salary(profile, job)
        work_mode_score = self._score_work_mode(profile, job)

        overall_match = self._compute_overall_match(
            required_score,
            preferred_score,
            experience_score,
            education_score,
            location_score,
            salary_score,
            work_mode_score,
        )

        result = MatchResult(
            overall_match=overall_match,
            required_skill_score=required_score,
            preferred_skill_score=preferred_score,
            experience_score=experience_score,
            education_score=education_score,
            location_score=location_score,
            matched_skills=matched_skills,
            missing_required_skills=missing_required,
            missing_preferred_skills=missing_preferred,
            extra_candidate_skills=extra_candidate_skills,
            salary_score=salary_score,
            work_mode_score=work_mode_score,
        )

        result.strengths = self._generate_strengths(result)
        result.weaknesses = self._generate_weaknesses(result)
        result.recommendation = self._generate_recommendation(result.overall_match)

        return result

    def score_job(self, profile: MatcherProfile, job: MatcherJob) -> MatchResult:
        return self.match(profile, job)

    def score_jobs(
        self, profile: MatcherProfile, jobs: list[MatcherJob]
    ) -> list[MatchResult]:
        results = [self.match(profile, job) for job in jobs]

        if results:
            scores = [result.overall_match for result in results]
            logger.info(
                "Scored %d jobs: average=%.2f, highest=%.2f, lowest=%.2f",
                len(results),
                sum(scores) / len(scores),
                max(scores),
                min(scores),
            )
        else:
            logger.info("Scored 0 jobs")

        return results

    def _score_skills(
        self, candidate_normalized: dict[str, str], job_skills: list[str]
    ) -> tuple[list[str], list[str], float]:
        if not job_skills:
            return [], [], 100.0

        matched: list[str] = []
        missing: list[str] = []

        for skill in job_skills:
            normalized_skill = self._skill_matcher.normalize(skill)
            if normalized_skill in candidate_normalized:
                matched.append(skill)
            else:
                missing.append(skill)

        score = round((len(matched) / len(job_skills)) * 100, 2)
        return matched, missing, score

    def _compute_extra_skills(
        self,
        candidate_normalized: dict[str, str],
        required_skills: list[str],
        preferred_skills: list[str],
    ) -> list[str]:
        job_normalized = {
            self._skill_matcher.normalize(skill)
            for skill in required_skills + preferred_skills
        }
        extra: list[str] = []
        for normalized_skill, original_skill in candidate_normalized.items():
            if normalized_skill not in job_normalized:
                extra.append(original_skill)
        return extra

    def _merge_unique(self, first: list[str], second: list[str]) -> list[str]:
        seen: set[str] = set()
        merged: list[str] = []
        for skill in first + second:
            normalized = self._skill_matcher.normalize(skill)
            if normalized in seen:
                continue
            seen.add(normalized)
            merged.append(skill)
        return merged

    def _score_experience(self, profile: MatcherProfile, job: MatcherJob) -> float:
        if job.min_experience_years is None:
            return 100.0

        try:
            min_exp = float(job.min_experience_years)
        except (ValueError, TypeError):
            return 100.0

        if min_exp <= 0:
            return 100.0

        try:
            cand_exp = float(profile.years_of_experience)
        except (ValueError, TypeError):
            cand_exp = 0.0

        ratio = cand_exp / min_exp
        return float(round(min(ratio, 1.0) * 100, 2))

    def _score_education(self, profile: MatcherProfile, job: MatcherJob) -> float:
        if not job.required_degree:
            return 100.0

        if not profile.highest_degree:
            return 0.0

        required_level = DEGREE_HIERARCHY.get(job.required_degree.strip().lower())
        candidate_level = DEGREE_HIERARCHY.get(profile.highest_degree.strip().lower())

        if required_level is None or candidate_level is None:
            return 0.0

        return 100.0 if candidate_level >= required_level else 0.0

    def _score_location(self, profile: MatcherProfile, job: MatcherJob) -> float:
        if not job.location:
            return 100.0

        if not profile.preferred_location:
            return 100.0

        normalized_preferred = profile.preferred_location.strip().lower()
        if normalized_preferred == "any":
            return 100.0

        return 100.0 if normalized_preferred == job.location.strip().lower() else 0.0

    def _score_salary(self, profile: MatcherProfile, job: MatcherJob) -> float:
        if profile.expected_salary_min is None or job.salary_max is None:
            return 100.0

        try:
            cand_min = float(profile.expected_salary_min)
            job_max = float(job.salary_max)
        except (ValueError, TypeError):
            return 100.0

        if job_max <= 0:
            return 100.0 if cand_min <= 0 else 50.0

        if cand_min <= job_max:
            return 100.0

        overage_ratio = cand_min / job_max
        score = max(0.0, 100.0 - ((overage_ratio - 1.0) * 100))
        return float(round(score, 2))

    def _score_work_mode(self, profile: MatcherProfile, job: MatcherJob) -> float:
        if not job.work_mode:
            return 100.0

        normalized_job_mode = job.work_mode.strip().lower()

        if profile.remote_only:
            return 100.0 if normalized_job_mode == WORK_MODE_REMOTE else 0.0

        if not profile.preferred_work_mode:
            return 100.0

        normalized_preferred_mode = profile.preferred_work_mode.strip().lower()
        if normalized_preferred_mode == "any":
            return 100.0

        return 100.0 if normalized_preferred_mode == normalized_job_mode else 50.0

    def _compute_overall_match(
        self,
        required_score: float,
        preferred_score: float,
        experience_score: float,
        education_score: float,
        location_score: float,
        salary_score: float,
        work_mode_score: float,
    ) -> float:
        weighted_sum = (
            float(required_score) * OVERALL_WEIGHTS["required_skill_score"]
            + float(preferred_score) * OVERALL_WEIGHTS["preferred_skill_score"]
            + float(experience_score) * OVERALL_WEIGHTS["experience_score"]
            + float(salary_score) * OVERALL_WEIGHTS["salary_score"]
            + float(location_score) * OVERALL_WEIGHTS["location_score"]
            + float(education_score) * OVERALL_WEIGHTS["education_score"]
            + float(work_mode_score) * OVERALL_WEIGHTS["work_mode_score"]
        )
        return float(round(weighted_sum, 2))

    def _generate_strengths(self, result: MatchResult) -> list[str]:
        strengths: list[str] = []

        if result.required_skill_score >= 90:
            strengths.append("Strong match on required skills")
        if result.preferred_skill_score >= 75:
            strengths.append("Good coverage of preferred skills")
        if result.experience_score >= 100:
            strengths.append("Meets or exceeds experience requirement")
        if result.education_score >= 100:
            strengths.append("Meets education requirement")
        if result.location_score >= 100:
            strengths.append("Location matches candidate's preference")
        if result.salary_score >= 100:
            strengths.append("Salary expectations align with job offer")
        if result.work_mode_score >= 100:
            strengths.append("Work mode matches candidate's preference")

        return strengths

    def _generate_weaknesses(self, result: MatchResult) -> list[str]:
        weaknesses: list[str] = []

        if result.missing_required_skills:
            weaknesses.append(
                f"Missing required skills: {', '.join(result.missing_required_skills)}"
            )
        if result.missing_preferred_skills:
            weaknesses.append(
                f"Missing preferred skills: {', '.join(result.missing_preferred_skills)}"
            )
        if result.experience_score < 100:
            weaknesses.append("Experience below job requirement")
        if result.education_score < 100:
            weaknesses.append("Education below job requirement")
        if result.location_score < 100:
            weaknesses.append("Location does not match candidate's preference")
        if result.salary_score < 100:
            weaknesses.append("Salary expectations exceed job's offered range")
        if result.work_mode_score < 100:
            weaknesses.append("Work mode does not match candidate's preference")

        return weaknesses

    def _generate_recommendation(self, overall_match: float) -> str:
        if overall_match >= 90:
            return RECOMMENDATION_EXCELLENT
        if overall_match >= 75:
            return RECOMMENDATION_STRONG
        if overall_match >= 60:
            return RECOMMENDATION_GOOD
        if overall_match >= 40:
            return RECOMMENDATION_AVERAGE
        return RECOMMENDATION_POOR