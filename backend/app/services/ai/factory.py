from app.config import AI_PROVIDER

from .gemini_service import GeminiService
from .groq_service import GroqService


def get_ai_service():

    provider = AI_PROVIDER.lower()

    if provider == "groq":
        return GroqService()

    if provider == "gemini":
        return GeminiService()

    raise ValueError(f"Unknown AI provider: {provider}")