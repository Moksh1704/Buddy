import asyncio
import logging

from groq import Groq

from app.core.config import settings

logger = logging.getLogger(__name__)

FALLBACK_MODELS = [
    "llama-3.3-70b-versatile",
    "openai/gpt-oss-20b",
    "qwen/qwen3.8-27b",
    "llama3-70b-8192",
    "llama3-8b-8192",
]


class GroqProviderError(Exception):
    pass


class GroqProvider:
    def __init__(self) -> None:
        self._api_key = settings.GROQ_API_KEY
        configured_model = settings.GROQ_MODEL or "llama-3.3-70b-versatile"
        if "llama-3.1" in configured_model:
            configured_model = "llama-3.3-70b-versatile"
        models = [configured_model]
        for m in FALLBACK_MODELS:
            if m not in models and "llama-3.1" not in m:
                models.append(m)
        self._models = models

    async def generate(self, prompt: str) -> str:
        if not self._api_key:
            raise GroqProviderError("Groq API key is not configured")

        client = Groq(api_key=self._api_key)
        last_error: Exception | None = None

        for model_name in self._models:
            def _call(m: str = model_name) -> str:
                response = client.chat.completions.create(
                    model=m,
                    messages=[{"role": "user", "content": prompt}],
                )
                content = response.choices[0].message.content
                if not content:
                    raise GroqProviderError(f"Empty response from Groq with {m}")
                return content

            try:
                return await asyncio.to_thread(_call)
            except Exception as exc:
                last_error = exc
                err_str = str(exc)
                if "model_not_found" in err_str or "does not exist" in err_str or "404" in err_str:
                    logger.warning("Groq model %s unavailable, trying next fallback...", model_name)
                    continue
                raise GroqProviderError(err_str) from exc

        raise GroqProviderError(str(last_error) if last_error else "All Groq models failed")