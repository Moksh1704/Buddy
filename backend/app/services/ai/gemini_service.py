"""
app/services/gemini_service.py

Service layer wrapper around Google's Gemini API (google-genai SDK).
Provides resume analysis via structured JSON extraction.
"""

import json
import logging
from typing import Any, Dict, Set
from google.genai import types

from google import genai
from .base import AIService

from app.config import GEMINI_API_KEY, GEMINI_MODEL

logger = logging.getLogger(__name__)


class GeminiServiceError(Exception):
    """Raised when the Gemini service fails to produce a usable response."""


class GeminiService(AIService):
    """
    Service wrapper around the Gemini API for AI-powered career assistant
    features (resume analysis, job description analysis, resume rewriting,
    cover letter generation, recruiter message generation).

    The client is initialized once and reused across method calls.
    """

    REQUIRED_FIELDS: Dict[str, type] = {
        "name": str,
        "email": str,
        "phone": str,
        "summary": str,
        "skills": list,
        "projects": list,
        "experience": list,
        "education": list,
        "certifications": list,
    }

    REQUIRED_JOB_FIELDS: Dict[str, type] = {
        "required_skills": list,
        "preferred_skills": list,
        "responsibilities": list,
        "qualifications": list,
        "education_requirements": list,
        "experience_requirements": list,
        "keywords": list,
        "analysis_summary": str,
    }

    def __init__(self) -> None:
        """
        Initialize the Gemini client using GEMINI_API_KEY from app.config.

        Raises:
            GeminiServiceError: If GEMINI_API_KEY is not set.
        """
        if not GEMINI_API_KEY:
            raise GeminiServiceError(
                "GEMINI_API_KEY is not configured in app.config."
            )

        self._model_name = GEMINI_MODEL
        print("Using Gemini model:", self._model_name)
        self._client = genai.Client(api_key=GEMINI_API_KEY)

    def analyze_resume(self, resume_text: str) -> Dict[str, Any]:
        """
        Analyze raw resume text and extract structured information using
        Gemini.

        Args:
            resume_text: The extracted plain text of a resume.

        Returns:
            A dictionary matching the schema:
            {
                "name": str,
                "email": str,
                "phone": str,
                "summary": str,
                "skills": list,
                "projects": list,
                "experience": list,
                "education": list,
                "certifications": list
            }

        Raises:
            ValueError: If resume_text is empty or not a string.
            GeminiServiceError: If the Gemini API call fails, the response
                is not valid JSON, or the response fails schema validation.
        """
        if not isinstance(resume_text, str) or not resume_text.strip():
            raise ValueError("resume_text must be a non-empty string.")

        prompt = self._build_resume_analysis_prompt(resume_text)

        try:
            response = self._client.models.generate_content(
                model=self._model_name,
                contents=prompt,
                config=types.GenerateContentConfig(
                    temperature=0.2,
                    response_mime_type="application/json",
                ),
            )
        except Exception as exc:
            logger.exception("Gemini API call failed during analyze_resume.")
            raise GeminiServiceError(f"Gemini API call failed: {exc}") from exc

        raw_text = getattr(response, "text", None)

        if not raw_text:
            logger.exception("Gemini returned an empty response for analyze_resume.")
            raise GeminiServiceError("Gemini returned an empty response.")

        parsed = self._parse_json_response(raw_text)
        self._validate_schema(parsed, self.REQUIRED_FIELDS, context="resume")

        return parsed

    def analyze_job_description(self, job_description: str) -> Dict[str, Any]:
        """
        Analyze a raw job description and extract structured information
        using Gemini.

        Args:
            job_description: The raw text of a job posting/description.

        Returns:
            A dictionary matching the schema:
            {
                "required_skills": list,
                "preferred_skills": list,
                "responsibilities": list,
                "qualifications": list,
                "education_requirements": list,
                "experience_requirements": list,
                "keywords": list,
                "analysis_summary": str
            }

        Raises:
            ValueError: If job_description is empty or not a string.
            GeminiServiceError: If the Gemini API call fails, the response
                is not valid JSON, or the response fails schema validation.
        """
        if not isinstance(job_description, str) or not job_description.strip():
            raise ValueError("job_description must be a non-empty string.")

        prompt = self._build_job_analysis_prompt(job_description)

        try:
            response = self._client.models.generate_content(
                model=self._model_name,
                contents=prompt,
                config=types.GenerateContentConfig(
                    temperature=0.2,
                    response_mime_type="application/json",
                ),
            )
        except Exception as exc:
            logger.exception("Gemini API call failed during analyze_job_description.")
            raise GeminiServiceError(f"Gemini API call failed: {exc}") from exc

        raw_text = getattr(response, "text", None)

        if not raw_text:
            logger.exception("Gemini returned an empty response for analyze_job_description.")
            raise GeminiServiceError("Gemini returned an empty response.")

        parsed = self._parse_json_response(raw_text)
        self._validate_schema(parsed, self.REQUIRED_JOB_FIELDS, context="job description")

        return parsed

    def rewrite_resume(self, *args: Any, **kwargs: Any) -> Dict[str, Any]:
        """
        Rewrite/improve resume content for ATS-friendliness.

        Not yet implemented.
        """
        raise NotImplementedError("rewrite_resume() is not implemented yet.")

    def generate_cover_letter(self, *args: Any, **kwargs: Any) -> str:
        """
        Generate a cover letter tailored to a resume and job description.

        Not yet implemented.
        """
        raise NotImplementedError("generate_cover_letter() is not implemented yet.")

    def generate_recruiter_message(self, *args: Any, **kwargs: Any) -> str:
        """
        Generate an outreach message to a recruiter.

        Not yet implemented.
        """
        raise NotImplementedError("generate_recruiter_message() is not implemented yet.")

    @staticmethod
    def _build_resume_analysis_prompt(resume_text: str) -> str:
        """
        Build the prompt instructing Gemini to extract structured resume
        data as strict JSON.

        Args:
            resume_text: The raw resume text to analyze.

        Returns:
            The full prompt string to send to Gemini.
        """
        return f"""You are a resume parsing engine.

Extract structured information from the resume text below and return
ONLY a single valid JSON object matching the schema exactly.

Strict rules:
- Never guess information that is not explicitly present in the resume.
- Never fabricate information.
- If a piece of information is unavailable, use an empty string for
  string fields or an empty array for list fields.
- Preserve the original wording from the resume whenever possible;
  do not paraphrase or summarize unless the field is explicitly a
  summary field.
- Return ONLY valid JSON. Nothing else.
- Never include markdown formatting.
- Never wrap the JSON in ```json or any other code fence.
- Never include explanations, comments, or additional commentary.
- Never include any keys other than the ones defined in the schema below.

Required JSON schema:
{{
  "name": "",
  "email": "",
  "phone": "",
  "summary": "",
  "skills": [],
  "projects": [],
  "experience": [],
  "education": [],
  "certifications": []
}}

Resume text:
\"\"\"
{resume_text}
\"\"\"
"""

    @staticmethod
    def _build_job_analysis_prompt(job_description: str) -> str:
        """
        Build the prompt instructing Gemini to extract structured job
        posting data as strict JSON.

        Args:
            job_description: The raw job description text to analyze.

        Returns:
            The full prompt string to send to Gemini.
        """
        return f"""You are a job description parsing engine.

Extract structured information from the job description below and
return ONLY a single valid JSON object matching the schema exactly.

Strict rules:
- Never guess information that is not explicitly present in the job
  description.
- Never fabricate information.
- If a piece of information is unavailable, use an empty string for
  string fields or an empty array for list fields.
- Preserve the original wording from the job description whenever
  possible; do not paraphrase or summarize unless the field is
  explicitly a summary field.
- "required_skills" are skills explicitly stated as mandatory/required.
- "preferred_skills" are skills explicitly stated as nice-to-have,
  preferred, or a plus.
- "keywords" are important role-related terms (tools, technologies,
  domains) that don't already appear in required_skills or
  preferred_skills.
- Return ONLY valid JSON. Nothing else.
- Never include markdown formatting.
- Never wrap the JSON in ```json or any other code fence.
- Never include explanations, comments, or additional commentary.
- Never include any keys other than the ones defined in the schema below.

Required JSON schema:
{{
  "required_skills": [],
  "preferred_skills": [],
  "responsibilities": [],
  "qualifications": [],
  "education_requirements": [],
  "experience_requirements": [],
  "keywords": [],
  "analysis_summary": ""
}}

Job description:
\"\"\"
{job_description}
\"\"\"
"""

    @staticmethod
    def _parse_json_response(raw_text: str) -> Dict[str, Any]:
        """
        Clean and parse a Gemini text response into a JSON dictionary.

        Strips markdown code fences if present, then parses the result
        as JSON.

        Args:
            raw_text: The raw text response returned by Gemini.

        Returns:
            The parsed JSON object as a dictionary.

        Raises:
            GeminiServiceError: If the cleaned text is not valid JSON.
        """
        cleaned = raw_text.strip()

        if cleaned.startswith("```"):
            cleaned = cleaned.strip("`")
            if cleaned.lower().startswith("json"):
                cleaned = cleaned[4:]
            cleaned = cleaned.strip()

        try:
            parsed = json.loads(cleaned)
        except json.JSONDecodeError as exc:
            logger.exception("Failed to parse Gemini response as JSON.")
            raise GeminiServiceError(
                f"Gemini response was not valid JSON: {exc}"
            ) from exc

        if not isinstance(parsed, dict):
            logger.exception(
                "Gemini response JSON was not an object at the top level."
            )
            raise GeminiServiceError(
                "Gemini response JSON was not an object at the top level."
            )

        return parsed

    @staticmethod
    def _validate_schema(
        parsed: Dict[str, Any],
        required_fields: Dict[str, type],
        context: str,
    ) -> None:
        """
        Validate that a parsed JSON object contains all required fields
        with the correct types.

        Args:
            parsed: The parsed JSON object returned by Gemini.
            required_fields: Mapping of field name to expected type.
            context: Short label used in error messages (e.g. "resume").

        Raises:
            GeminiServiceError: If any required field is missing or has
                an incorrect type.
        """
        missing_fields: Set[str] = set(required_fields.keys()) - set(parsed.keys())

        if missing_fields:
            logger.exception(
                "Gemini %s response is missing required fields: %s",
                context,
                ", ".join(sorted(missing_fields)),
            )
            raise GeminiServiceError(
                f"Gemini {context} response is missing required fields: "
                f"{', '.join(sorted(missing_fields))}"
            )

        invalid_type_fields = []

        for field_name, expected_type in required_fields.items():
            value = parsed.get(field_name)
            if not isinstance(value, expected_type):
                invalid_type_fields.append(
                    f"{field_name} (expected {expected_type.__name__}, "
                    f"got {type(value).__name__})"
                )

        if invalid_type_fields:
            logger.exception(
                "Gemini %s response has invalid field types: %s",
                context,
                ", ".join(invalid_type_fields),
            )
            raise GeminiServiceError(
                f"Gemini {context} response has invalid field types: "
                f"{', '.join(invalid_type_fields)}"
            )