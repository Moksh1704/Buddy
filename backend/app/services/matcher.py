# app/services/matcher.py

import logging
from typing import Any, Dict, List

logger = logging.getLogger(__name__)

REQUIRED_SKILLS_WEIGHT: float = 70.0
PREFERRED_SKILLS_WEIGHT: float = 20.0
KEYWORDS_WEIGHT: float = 10.0


def normalize_list(values: Any) -> List[str]:
    """
    Normalize a list of string-like values.

    Lowercases, strips whitespace, removes duplicates, and ignores
    empty values. Non-list or None input is treated as an empty list.

    Args:
        values: A list of values (typically strings) to normalize.

    Returns:
        A list of unique, lowercased, stripped, non-empty strings.
    """
    if not values or not isinstance(values, list):
        return []

    normalized: List[str] = []

    for value in values:
        if not isinstance(value, str):
            continue

        cleaned = value.strip().lower()

        if not cleaned:
            continue

        if cleaned not in normalized:
            normalized.append(cleaned)

    return normalized


def _safe_ratio(matched_count: int, total_count: int) -> float:
    """
    Compute a matched/total ratio, avoiding division by zero.

    Args:
        matched_count: Number of matched items.
        total_count: Total number of items.

    Returns:
        The ratio as a float, or 0.0 if total_count is 0.
    """
    if total_count == 0:
        return 0.0

    return matched_count / total_count


def _build_strengths(
    matched_required: List[str],
    matched_preferred: List[str],
    matched_keywords: List[str],
) -> List[str]:
    """
    Generate human-readable strengths based on matched items.

    Args:
        matched_required: Required skills present in the resume.
        matched_preferred: Preferred skills present in the resume.
        matched_keywords: Keywords present in the resume.

    Returns:
        A list of strength statements.
    """
    strengths: List[str] = []

    for skill in matched_required:
        strengths.append(f"Strong {skill.title()} background")

    for skill in matched_preferred:
        strengths.append(f"Has {skill.title()} experience")

    if matched_keywords:
        strengths.append("Resume aligns well with key role terminology")

    return strengths


def _build_weaknesses(missing_required: List[str], missing_preferred: List[str]) -> List[str]:
    """
    Generate human-readable weaknesses based on missing items.

    Args:
        missing_required: Required skills missing from the resume.
        missing_preferred: Preferred skills missing from the resume.

    Returns:
        A list of weakness statements.
    """
    weaknesses: List[str] = []

    for skill in missing_required:
        weaknesses.append(f"Missing {skill.title()}")

    for skill in missing_preferred:
        weaknesses.append(f"Limited {skill.title()} experience")

    return weaknesses


def _build_recommendations(missing_required: List[str], missing_preferred: List[str]) -> List[str]:
    """
    Generate practical recommendations based on missing skills.

    Each recommendation corresponds to one missing required or
    preferred skill.

    Args:
        missing_required: Required skills missing from the resume.
        missing_preferred: Preferred skills missing from the resume.

    Returns:
        A list of recommendation statements.
    """
    recommendations: List[str] = []

    for skill in missing_required:
        recommendations.append(f"Learn {skill.title()}")
        recommendations.append(f"Add {skill.title()} to portfolio")

    for skill in missing_preferred:
        recommendations.append(f"Complete a beginner project in {skill.title()}")

    return recommendations


def calculate_match(resume: Any, job: Any) -> Dict[str, Any]:
    """
    Calculate a match score between a Resume and a Job based on skills
    and keyword overlap, computed entirely locally.

    Weighting:
        - Required skills: 70%
        - Preferred skills: 20%
        - Keywords: 10%

    Args:
        resume: A SQLAlchemy Resume object with a `skills` JSONB field.
        job: A SQLAlchemy Job object with `required_skills`,
            `preferred_skills`, and `keywords` JSONB fields.

    Returns:
        A dictionary containing the match score, matched/missing
        skills and keywords, strengths, weaknesses, and
        recommendations.
    """
    logger.info("Matcher started.")

    resume_skills = normalize_list(getattr(resume, "skills", None))

    job_required_skills = normalize_list(getattr(job, "required_skills", None))
    job_preferred_skills = normalize_list(getattr(job, "preferred_skills", None))
    job_keywords = normalize_list(getattr(job, "keywords", None))

    matched_required_skills = [
        skill for skill in job_required_skills if skill in resume_skills
    ]
    missing_required_skills = [
        skill for skill in job_required_skills if skill not in resume_skills
    ]

    matched_preferred_skills = [
        skill for skill in job_preferred_skills if skill in resume_skills
    ]
    missing_preferred_skills = [
        skill for skill in job_preferred_skills if skill not in resume_skills
    ]

    matched_keywords = [
        keyword for keyword in job_keywords if keyword in resume_skills
    ]
    missing_keywords = [
        keyword for keyword in job_keywords if keyword not in resume_skills
    ]

    if not job_required_skills:
        logger.info("Job has no required skills. Match score defaulted to 0.")

        result = {
            "match_score": 0,
            "matched_required_skills": [],
            "missing_required_skills": [],
            "matched_preferred_skills": matched_preferred_skills,
            "missing_preferred_skills": missing_preferred_skills,
            "matched_keywords": matched_keywords,
            "missing_keywords": missing_keywords,
            "strengths": [],
            "weaknesses": [],
            "recommendations": [],
        }

        logger.info("Matcher completed. Match score: 0")

        return result

    required_score = _safe_ratio(len(matched_required_skills), len(job_required_skills))
    preferred_score = _safe_ratio(len(matched_preferred_skills), len(job_preferred_skills))
    keyword_score = _safe_ratio(len(matched_keywords), len(job_keywords))

    raw_score = (
        (required_score * REQUIRED_SKILLS_WEIGHT)
        + (preferred_score * PREFERRED_SKILLS_WEIGHT)
        + (keyword_score * KEYWORDS_WEIGHT)
    )

    match_score = max(0, min(100, round(raw_score)))

    strengths = _build_strengths(
        matched_required_skills,
        matched_preferred_skills,
        matched_keywords,
    )

    weaknesses = _build_weaknesses(
        missing_required_skills,
        missing_preferred_skills,
    )

    recommendations = _build_recommendations(
        missing_required_skills,
        missing_preferred_skills,
    )

    logger.info("Match score: %s", match_score)
    logger.info("Matcher completed.")

    return {
        "match_score": match_score,
        "matched_required_skills": matched_required_skills,
        "missing_required_skills": missing_required_skills,
        "matched_preferred_skills": matched_preferred_skills,
        "missing_preferred_skills": missing_preferred_skills,
        "matched_keywords": matched_keywords,
        "missing_keywords": missing_keywords,
        "strengths": strengths,
        "weaknesses": weaknesses,
        "recommendations": recommendations,
    }