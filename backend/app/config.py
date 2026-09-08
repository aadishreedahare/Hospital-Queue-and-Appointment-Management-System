import os
from pydantic import Field
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """
    Central app configuration. Reads from environment variables / .env file.
    Swap DATABASE_URL to a Postgres/MySQL DSN in production without touching
    any other code (SQLAlchemy handles the dialect differences).
    """

    database_url: str = os.getenv("DATABASE_URL", "sqlite:///./hospital.db")
    secret_key: str = os.getenv("SECRET_KEY", "dev-secret-key-change-me-in-production")
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 60 * 24 * 7  # 7 days

    # NOTE: this field is intentionally typed `str`, not `list[str]`. pydantic-settings
    # auto-JSON-decodes env vars for list-typed fields *before* any custom validator
    # runs, which crashes on a plain comma-separated value. Parsing it ourselves via
    # the `cors_origins` property below sidesteps that entirely.
    cors_origins_raw: str = Field(
        default="http://localhost:5173,http://127.0.0.1:5173",
        validation_alias="CORS_ORIGINS",
    )

    class Config:
        env_file = ".env"

    @property
    def cors_origins(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins_raw.split(",") if origin.strip()]


settings = Settings()
