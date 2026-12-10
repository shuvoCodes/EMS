"""Application configuration using Pydantic Settings."""

from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Central settings loaded from environment variables or .env file."""

    APP_NAME: str = "Edu Expert — Education Management System API"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = True

    SECRET_KEY: str = "edu-expert-dev-secret-key-change-in-production-2026"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 120
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # SQLite keeps a fresh checkout runnable; set DATABASE_URL in Backend/.env
    # to use PostgreSQL.
    DATABASE_URL: str = "sqlite:///./edu_expert.db"
    CORS_ORIGINS: list[str] = ["http://localhost:3000", "http://localhost:5173"]

    SMS_PROVIDER_MODE: str = "mock"
    PAYMENT_GATEWAY_WEBHOOK_SECRET: str = "dev-webhook-secret"

    model_config = SettingsConfigDict(
        env_file=Path(__file__).resolve().parents[2] / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


@lru_cache
def get_settings() -> Settings:
    """Return cached application settings instance."""
    return Settings()
