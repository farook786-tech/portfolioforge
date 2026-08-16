import os
from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import field_validator

class Settings(BaseSettings):
    PROJECT_NAME: str = "PortfolioForge API"
    VERSION: str = "1.0.0"
    API_PREFIX: str = "/api"
    
    OPENAI_API_KEY: str = ""
    OPENAI_MODEL: str = "gpt-4o-mini"
    OPENAI_BASE_URL: str = ""
    
    DATABASE_URL: str = "sqlite:///./portfolioforge.db"
    
    CORS_ORIGINS: str = "http://localhost:5173,http://localhost:3000,http://127.0.0.1:5173"
    
    ENVIRONMENT: str = "development"
    MAX_UPLOAD_SIZE_MB: int = 10
    
    # Per-IP Rate Limits (Requests per minute)
    ENABLE_RATE_LIMITS: bool = True
    RATE_LIMIT_RESUME_PARSE: int = 10
    RATE_LIMIT_AI_EXTRACT: int = 5
    RATE_LIMIT_AI_GENERATE: int = 5
    RATE_LIMIT_ATS_ANALYZE: int = 10
    RATE_LIMIT_ATS_OPTIMIZE: int = 5
    
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

    @property
    def cors_origins_list(self) -> List[str]:
        if isinstance(self.CORS_ORIGINS, str):
            return [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]
        return ["*"]

settings = Settings()
