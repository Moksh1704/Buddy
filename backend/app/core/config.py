from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore"
    )

    DATABASE_URL: str

    UPLOAD_DIR: str = "uploads"

    MAX_UPLOAD_SIZE: int = 10485760

    ALLOWED_ORIGINS: list[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ]

    GEMINI_API_KEY_1: str
    GEMINI_API_KEY_2: str
    GEMINI_API_KEY_3: str
    GEMINI_API_KEY_4: str

    GEMINI_MODEL: str

    GROQ_API_KEY: str
    GROQ_MODEL: str


settings = Settings()