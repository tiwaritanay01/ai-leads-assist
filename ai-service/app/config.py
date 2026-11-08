import os
from pydantic_settings import BaseSettings
from pydantic import ConfigDict
from typing import Optional

class Settings(BaseSettings):
    AI_PROVIDER: str = "mock"  # "mock", "ollama", "cloud"
    OLLAMA_BASE_URL: str = "http://localhost:11434"
    OLLAMA_MODEL: str = "llama3:latest"
    CLOUD_AI_API_KEY: Optional[str] = None
    CLOUD_AI_API_BASE: Optional[str] = "https://api.openai.com/v1"
    CLOUD_AI_MODEL: Optional[str] = "gpt-4o-mini"
    
    # SSRF Protection
    ALLOWED_SCHEMES: list[str] = ["http", "https"]
    REQUEST_TIMEOUT_SECONDS: float = 8.0
    MAX_REDIRECTS: int = 3
    MAX_BODY_BYTES: int = 2 * 1024 * 1024  # 2MB limit

    model_config = ConfigDict(env_file=".env", extra="ignore")

settings = Settings()
