# app/services/interview_service.py

"""
app/services/interview_service.py

Service layer wrapper around Gemini for personalized interview
question generation. Reuses the Gemini client already initialized
by GeminiService.
"""

import json
import logging
from typing import Any, Dict, List

from google.genai import types

from app.services.ai.gemini_service import GeminiService

logger = logging.getLogger(__name__)


class InterviewServiceError(Exception):
    """Raised when the interview service fails to produce a usable response."""


class InterviewService:
    """
    Service wrapper around the Gemini API for generating personalized
    interview questions based on a candidate's resume and a target job.

    Reuses an existing GeminiService instance's client rather than
    initializing a new one.
    """

    QUESTION_LIST_FIELDS: List[str] = [
        "technical_questions",
        "project_questions",
        "behavioural_questions",
        "hr_questions",
    ]

    BASE_ITEM_KEYS: Dict[str, type] = {
        "question": str,
        "sample_answer": str,
    }

    TECHNICAL_EXTRA_KEYS: Dict[str, type] = {
        "difficulty": str,
    }

    def __init__(self, gemini_service: GeminiService) -> None:
        """
        Initialize the InterviewService using an existing GeminiService's
        client and model configuration.

        Args:
            gemini_service: An already-initialized GeminiService instance
                whose Gemini client will be reused.

        Raises:
            InterviewServiceError: If gemini_service is not provided or is
                missing a usable client.
        """
        if gemini_service is None or getattr(gemini_service, "_client", None) is None:
            raise InterviewServiceError(
                "A valid GeminiService instance with an initialized client "
                "is required."
            )

        self._client = gemini_service._client
        self._model_name = gemini_service._model_name

    def generate_interview_questions(self, resume: Any, job: Any) -> Dict[str, Any]:
        """
        Generate personalized interview questions based on a candidate's
        resume and a target job.

        Args:
            resume: A SQLAlchemy Resume object with `skills`, `projects`,
                `experience`, `education`, `certifications`, and
                `summary` fields.
            job: A SQLAlchemy Job object with `required_skills`,
                `preferred_skills`, `responsibilities`, `qualifications`,
                `keywords`, and `analysis_summary` fields.

        Returns:
            A dictionary matching the schema:
            {
                "technical_questions": [
                    {"question": str, "difficulty": str, "sample_answer": str}
                ],
                "project_questions": [
                    {"question": str, "sample_answer": str}
                ],
                "behavioural_questions": [
                    {"question": str, "sample_answer": str}
                ],
                "hr_questions": [
                    {"question": str, "sample_answer": str}
                ]
            }

        Raises:
            InterviewServiceError: If the Gemini API call fails, the
                response is not valid JSON, or the response fails schema
                validation.
        """
        logger.info("Interview generation started.")

        prompt = self._build_interview_prompt(resume, job)

        logger.info("Prompt built.")

        try:
            response = self._client.models.generate_content(
                model=self._model_name,
                contents=prompt,
                config=types.GenerateContentConfig(
                    temperature=0.4,
                    response_mime_type="application/json",
                ),
            )
        except Exception as exc:
            logger.exception(
                "Gemini API call failed during generate_interview_questions."
            )
            raise InterviewServiceError(f"Gemini API call failed: {exc}") from exc

        raw_text = getattr(response, "text", None)

        if not raw_text:
            logger.exception(
                "Gemini returned an empty response for "
                "generate_interview_questions."
            )
            raise InterviewServiceError("Gemini returned an empty response.")

        logger.info("Gemini response received.")

        parsed = self._parse_json_response(raw_text)
        self._validate_schema(parsed)

        logger.info("Validation success.")
        logger.info("Generation completed.")

        return parsed

    @staticmethod
    def _build_interview_prompt(resume: Any, job: Any) -> str:
        """
        Build the prompt instructing Gemini to generate personalized
        interview questions as strict JSON.

        Args:
            resume: The Resume object to base questions on.
            job: The Job object to base questions on.

        Returns:
            The full prompt string to send to Gemini.
        """
        resume_data = {
            "summary": getattr(resume, "summary", None),
            "skills": getattr(resume, "skills", None),
            "projects": getattr(resume, "projects", None),
            "experience": getattr(resume, "experience", None),
            "education": getattr(resume, "education", None),
            "certifications": getattr(resume, "certifications", None),
        }

        job_data = {
            "required_skills": getattr(job, "required_skills", None),
            "preferred_skills": getattr(job, "preferred_skills", None),
            "responsibilities": getattr(job, "responsibilities", None),
            "qualifications": getattr(job, "qualifications", None),
            "keywords": getattr(job, "keywords", None),
            "analysis_summary": getattr(job, "analysis_summary", None),
        }

        resume_json = json.dumps(resume_data, ensure_ascii=False)
        job_json = json.dumps(job_data, ensure_ascii=False)

        return f"""You are an experienced Senior Technical Interviewer.

Generate interview questions based on BOTH the candidate resume and the
target job description provided below.

The questions must be personalised to this specific candidate and this
specific job. Do NOT ask only generic questions.

Base your questions on:
- Resume projects
- Resume skills
- Resume experience
- Job responsibilities
- Job required skills
- Job preferred skills

Rules:
- Return ONLY valid JSON. Nothing else.
- Never include markdown formatting.
- Never wrap the JSON in ```json or any other code fence.
- Never include explanations, comments, or additional commentary.
- Never include any keys other than the ones defined in the schema below.

Required JSON schema:
{{
  "technical_questions": [
    {{
      "question": "",
      "difficulty": "",
      "sample_answer": ""
    }}
  ],
  "project_questions": [
    {{
      "question": "",
      "sample_answer": ""
    }}
  ],
  "behavioural_questions": [
    {{
      "question": "",
      "sample_answer": ""
    }}
  ],
  "hr_questions": [
    {{
      "question": "",
      "sample_answer": ""
    }}
  ]
}}

Resume data:
\"\"\"
{resume_json}
\"\"\"

Job data:
\"\"\"
{job_json}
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
            InterviewServiceError: If the cleaned text is not valid JSON.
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
            raise InterviewServiceError(
                f"Gemini response was not valid JSON: {exc}"
            ) from exc

        if not isinstance(parsed, dict):
            logger.exception(
                "Gemini response JSON was not an object at the top level."
            )
            raise InterviewServiceError(
                "Gemini response JSON was not an object at the top level."
            )

        return parsed

    @classmethod
    def _validate_schema(cls, parsed: Dict[str, Any]) -> None:
        """
        Validate that a parsed interview questions JSON object contains
        all required top-level lists, and that every item within each
        list has the correct required keys and types.

        Args:
            parsed: The parsed JSON object returned by Gemini.

        Raises:
            InterviewServiceError: If any required field is missing or
                has an incorrect type.
        """
        missing_fields = set(cls.QUESTION_LIST_FIELDS) - set(parsed.keys())

        if missing_fields:
            logger.exception(
                "Gemini response is missing required fields: %s",
                ", ".join(sorted(missing_fields)),
            )
            raise InterviewServiceError(
                f"Gemini response is missing required fields: "
                f"{', '.join(sorted(missing_fields))}"
            )

        errors: List[str] = []

        for field_name in cls.QUESTION_LIST_FIELDS:
            value = parsed.get(field_name)

            if not isinstance(value, list):
                errors.append(
                    f"{field_name} (expected list, got {type(value).__name__})"
                )
                continue

            required_keys = dict(cls.BASE_ITEM_KEYS)
            if field_name == "technical_questions":
                required_keys.update(cls.TECHNICAL_EXTRA_KEYS)

            for index, item in enumerate(value):
                if not isinstance(item, dict):
                    errors.append(
                        f"{field_name}[{index}] (expected object, "
                        f"got {type(item).__name__})"
                    )
                    continue

                missing_item_keys = set(required_keys.keys()) - set(item.keys())

                if missing_item_keys:
                    errors.append(
                        f"{field_name}[{index}] missing keys: "
                        f"{', '.join(sorted(missing_item_keys))}"
                    )
                    continue

                for key_name, expected_type in required_keys.items():
                    key_value = item.get(key_name)
                    if not isinstance(key_value, expected_type):
                        errors.append(
                            f"{field_name}[{index}].{key_name} "
                            f"(expected {expected_type.__name__}, "
                            f"got {type(key_value).__name__})"
                        )

        if errors:
            logger.exception(
                "Gemini response failed validation: %s",
                "; ".join(errors),
            )
            raise InterviewServiceError(
                f"Gemini response failed validation: {'; '.join(errors)}"
            )