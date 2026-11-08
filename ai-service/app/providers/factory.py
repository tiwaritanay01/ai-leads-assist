from .base import BaseAIProvider
from .mock_provider import MockAIProvider
from .ollama_provider import OllamaProvider
from .cloud_provider import CloudAIProvider
from ..config import settings

def get_ai_provider() -> BaseAIProvider:
    provider = settings.AI_PROVIDER.lower().strip()
    if provider == "ollama":
        return OllamaProvider()
    elif provider == "cloud" and settings.CLOUD_AI_API_KEY:
        return CloudAIProvider()
    return MockAIProvider()

__all__ = ["BaseAIProvider", "MockAIProvider", "OllamaProvider", "CloudAIProvider", "get_ai_provider"]

