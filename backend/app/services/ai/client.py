import logging

from app.services.ai.gemini import GeminiProvider, GeminiProviderError
from app.services.ai.groq import GroqProvider, GroqProviderError

logger = logging.getLogger(__name__)


class AIClientError(Exception):
    pass


class AIClient:
    def __init__(self) -> None:
        self._gemini = GeminiProvider()
        self._groq = GroqProvider()

    async def generate(self, prompt: str) -> str:
        try:
            return await self._gemini.generate(prompt)
        except GeminiProviderError as exc:
            logger.info("Gemini provider unavailable (%s), falling back to Groq", exc)

        try:
            return await self._groq.generate(prompt)
        except GroqProviderError as exc:
            logger.error("Groq provider also failed: %s", exc)
            raise AIClientError(
                "All AI providers failed to generate a response"
            ) from exc


ai_client = AIClient()