import logging

from app.services.ai import AIClient, AIClientError, ai_client
from app.services.ai.prompts import build_skill_extraction_prompt

logger = logging.getLogger(__name__)


class SkillExtractionError(Exception):
    pass


class SkillExtractor:
    def __init__(self, ai_client_instance: AIClient = ai_client) -> None:
        self._ai_client = ai_client_instance

    def extract_skills(self, text: str) -> list[str]:
        if not text or not text.strip():
            raise SkillExtractionError("Input text must not be empty")

        prompt = build_skill_extraction_prompt(text)
        raw_response = self._call_ai(prompt)

        return self._parse_skills(raw_response)

    def _call_ai(self, prompt: str) -> str:
        import asyncio

        try:
            return asyncio.run(self._ai_client.generate(prompt))
        except AIClientError as exc:
            logger.error("AI client failed to extract skills: %s", exc)
            raise SkillExtractionError("AI service is currently unavailable") from exc

    def _parse_skills(self, raw_response: str) -> list[str]:
        lines = raw_response.strip().splitlines()
        skills: list[str] = []
        seen: set[str] = set()

        for line in lines:
            cleaned = line.strip().lstrip("-*•").strip()
            if not cleaned:
                continue
            normalized = cleaned.lower()
            if normalized in seen:
                continue
            seen.add(normalized)
            skills.append(cleaned)

        if not skills:
            logger.error("No skills extracted from AI response")
            raise SkillExtractionError("Failed to extract any skills from the text")

        return skills