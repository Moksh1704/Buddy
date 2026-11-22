import asyncio

from google import genai

from app.core.config import settings


class GeminiProviderError(Exception):
    pass


class GeminiProvider:
    def __init__(self) -> None:
        self._api_keys: list[str] = [
            key.strip()
            for key in (
                settings.GEMINI_API_KEY_1,
                settings.GEMINI_API_KEY_2,
                settings.GEMINI_API_KEY_3,
                settings.GEMINI_API_KEY_4,
            )
            if key and not key.strip().startswith("AQ.")
        ]
        # Fallback to valid Gemini model if non-existent gemini-3.6-flash is configured
        model = settings.GEMINI_MODEL
        if not model or model == "gemini-3.6-flash":
            model = "gemini-2.0-flash"
        self._model = model

    async def generate(self, prompt: str) -> str:
        if not self._api_keys:
            raise GeminiProviderError("No valid Gemini API key configured")

        last_error: Exception | None = None
        for api_key in self._api_keys:
            try:
                return await self._generate_with_key(api_key, prompt)
            except Exception as exc:
                last_error = exc
                continue
        raise GeminiProviderError(
            str(last_error) if last_error else "All Gemini API keys failed"
        )

    async def _generate_with_key(self, api_key: str, prompt: str) -> str:
        def _call() -> str:
            client = genai.Client(api_key=api_key)
            response = client.models.generate_content(
                model=self._model,
                contents=prompt,
            )
            if not response.text:
                raise GeminiProviderError("Empty response from Gemini")
            return response.text

        # Enforce max 8s timeout per key attempt to prevent request hangs
        return await asyncio.wait_for(asyncio.to_thread(_call), timeout=8.0)