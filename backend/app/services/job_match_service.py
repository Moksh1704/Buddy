import json
import logging

from app.services.ai import AIClient, AIClientError, ai_client
from app.services.ai.prompts import build_job_match_prompt
from app.services.matcher import Matcher, MatcherJob, MatcherProfile, MatchResult
from app.services.resume_service import ResumeNotFoundError, ResumeService

logger = logging.getLogger(__name__)

EXPECTED_KEYS = [
    "quick_summary",
    "resume_improvements",
]


class JobMatchAnalysisError(Exception):
    pass


class JobMatchResumeMissingError(Exception):
    pass


class JobMatchInvalidResponseError(Exception):
    pass


class JobMatchService:
    def __init__(
        self,
        resume_service: ResumeService,
        ai_client_instance: AIClient = ai_client,
    ) -> None:
        self._resume_service = resume_service
        self._ai_client = ai_client_instance
        self._matcher = Matcher()

    def analyze_match(
        self, profile: MatcherProfile, job: MatcherJob, job_description: str
    ) -> dict:
        resume = self._resume_service.get_active_resume()
        if resume is None:
            raise JobMatchResumeMissingError("No active resume exists")

        if not resume.parsed_text:
            raise JobMatchResumeMissingError("Resume has no parsed text available")

        deterministic_result = self._matcher.match(profile, job)

        ai_result = self._generate_ai_insights(
            resume_text=resume.parsed_text,
            job_description=job_description,
            deterministic_result=deterministic_result,
        )

        return self._combine_results(deterministic_result, ai_result)

    def _generate_ai_insights(
        self,
        resume_text: str,
        job_description: str,
        deterministic_result: MatchResult,
    ) -> dict:
        prompt = build_job_match_prompt(resume_text, job_description)
        prompt = self._augment_prompt_with_scores(prompt, deterministic_result)

        raw_response = self._call_ai(prompt)
        parsed = self._parse_response(raw_response)

        if parsed is None:
            logger.warning("Invalid Job Match JSON response, retrying once")
            raw_response = self._call_ai(prompt)
            parsed = self._parse_response(raw_response)

        if parsed is None:
            raise JobMatchInvalidResponseError(
                "AI returned invalid or incomplete job match analysis JSON"
            )

        return parsed

    def _augment_prompt_with_scores(self, prompt: str, result: MatchResult) -> str:
        return (
            f"{prompt}\n\n"
            "Deterministic scoring already computed (do not recalculate, use as "
            "context for your summary and improvements):\n"
            f"Overall Match: {result.overall_match}%\n"
            f"Required Skill Match: {result.required_skill_score}%\n"
            f"Preferred Skill Match: {result.preferred_skill_score}%\n"
            f"Experience Match: {result.experience_score}%\n"
            f"Education Match: {result.education_score}%\n"
            f"Location Match: {result.location_score}%\n"
            f"Matched Skills: {', '.join(result.matched_skills)}\n"
            f"Missing Required Skills: {', '.join(result.missing_required_skills)}\n"
            f"Missing Preferred Skills: {', '.join(result.missing_preferred_skills)}\n\n"
            "Return a strict JSON object with no markdown formatting, no code "
            "fences, and no additional commentary, containing exactly these keys:\n"
            "- quick_summary (string)\n"
            "- resume_improvements (array of strings)"
        )

    def _call_ai(self, prompt: str) -> str:
        import asyncio

        try:
            return asyncio.run(self._ai_client.generate(prompt))
        except AIClientError as exc:
            logger.error("AI client failed to generate job match analysis: %s", exc)
            raise JobMatchAnalysisError("AI service is currently unavailable") from exc

    def _parse_response(self, raw_response: str) -> dict | None:
        cleaned = self._strip_code_fences(raw_response)

        try:
            data = json.loads(cleaned)
        except json.JSONDecodeError as exc:
            logger.error("Failed to parse job match response as JSON: %s", exc)
            return None

        if not isinstance(data, dict):
            logger.error("Job match response JSON is not an object")
            return None

        if not all(key in data for key in EXPECTED_KEYS):
            logger.error("Job match response JSON is missing expected keys")
            return None

        return data

    def _strip_code_fences(self, text: str) -> str:
        stripped = text.strip()
        if stripped.startswith("```"):
            lines = stripped.splitlines()
            if lines and lines[0].startswith("```"):
                lines = lines[1:]
            if lines and lines[-1].startswith("```"):
                lines = lines[:-1]
            stripped = "\n".join(lines).strip()
        return stripped

    def _combine_results(self, deterministic_result: MatchResult, ai_result: dict) -> dict:
        return {
            "overall_match": deterministic_result.overall_match,
            "required_skill_score": deterministic_result.required_skill_score,
            "preferred_skill_score": deterministic_result.preferred_skill_score,
            "experience_score": deterministic_result.experience_score,
            "education_score": deterministic_result.education_score,
            "location_score": deterministic_result.location_score,
            "matched_skills": deterministic_result.matched_skills,
            "missing_required_skills": deterministic_result.missing_required_skills,
            "missing_preferred_skills": deterministic_result.missing_preferred_skills,
            "extra_candidate_skills": deterministic_result.extra_candidate_skills,
            "quick_summary": ai_result["quick_summary"],
            "resume_improvements": ai_result["resume_improvements"],
        }