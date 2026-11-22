import json
import logging

from app.services.ai import AIClient, AIClientError, ai_client
from app.services.resume_service import ResumeNotFoundError, ResumeService

logger = logging.getLogger(__name__)

ATS_PROMPT = """You are an ATS (Applicant Tracking System) simulator. Analyze \
the following resume and return a strict JSON object with no markdown \
formatting, no code fences, and no additional commentary.

The JSON object must have exactly these keys:
- overall_score (integer, 0-100)
- summary (string)
- strengths (array of strings)
- missing_keywords (array of strings)
- weak_sections (array of strings)
- strong_sections (array of strings)
- improvements (array of strings)
- estimated_score_after_improvements (integer, 0-100)

Resume:
{resume_text}
"""

EXPECTED_KEYS = [
    "overall_score",
    "summary",
    "strengths",
    "missing_keywords",
    "weak_sections",
    "strong_sections",
    "improvements",
    "estimated_score_after_improvements",
]


class ATSAnalysisError(Exception):
    pass


class ATSResumeMissingError(Exception):
    pass


class ATSInvalidResponseError(Exception):
    pass


class ATSService:
    def __init__(self, resume_service: ResumeService, ai_client_instance: AIClient = ai_client) -> None:
        self._resume_service = resume_service
        self._ai_client = ai_client_instance

    def analyze_resume(self) -> dict:
        """Generate an ATS analysis for the active resume and persist it.

        Always runs the AI (this is the only place analysis is generated).
        GET /resume/ must never call this — it only reads back what was
        stored here.
        """
        resume = self._resume_service.get_active_resume()
        if resume is None:
            raise ATSResumeMissingError("No active resume exists")

        if not resume.parsed_text:
            raise ATSResumeMissingError("Resume has no parsed text available")

        prompt = ATS_PROMPT.format(resume_text=resume.parsed_text)

        analysis = self._generate_analysis(prompt)

        # Persist immediately so a later GET /resume/ (e.g. after a page
        # refresh) can return this same result without re-running the AI.
        self._resume_service.save_analysis(resume, analysis)

        return analysis

    def _generate_analysis(self, prompt: str) -> dict:
        raw_response = self._call_ai(prompt)
        parsed = self._parse_response(raw_response)

        if parsed is None:
            raise ATSInvalidResponseError(
                "AI returned invalid or incomplete ATS analysis JSON"
            )

        return parsed

    def _call_ai(self, prompt: str) -> str:
        try:
            import asyncio

            return asyncio.run(self._ai_client.generate(prompt))
        except AIClientError as exc:
            logger.error("AI client failed to generate ATS analysis: %s", exc)
            raise ATSAnalysisError("AI service is currently unavailable") from exc

    def _parse_response(self, raw_response: str) -> dict | None:
        cleaned = self._strip_code_fences(raw_response)

        try:
            data = json.loads(cleaned)
        except json.JSONDecodeError as exc:
            logger.error("Failed to parse ATS response as JSON: %s", exc)
            return None

        if not isinstance(data, dict):
            logger.error("ATS response JSON is not an object")
            return None

        data.setdefault("overall_score", 70)
        data.setdefault("summary", "")
        data.setdefault("strengths", [])
        data.setdefault("missing_keywords", [])
        data.setdefault("weak_sections", [])
        data.setdefault("strong_sections", [])
        data.setdefault("improvements", [])
        data.setdefault("estimated_score_after_improvements", min(100, int(data.get("overall_score", 70)) + 10))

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