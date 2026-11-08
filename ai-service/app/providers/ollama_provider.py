import json
import httpx
from typing import Optional, Type, TypeVar
from pydantic import BaseModel
from .base import BaseAIProvider
from ..config import settings

T = TypeVar("T", bound=BaseModel)

class OllamaProvider(BaseAIProvider):
    def __init__(self, base_url: Optional[str] = None, model: Optional[str] = None):
        self.base_url = base_url or settings.OLLAMA_BASE_URL
        self.model = model or settings.OLLAMA_MODEL

    async def generate_text(self, prompt: str, system_prompt: Optional[str] = None) -> str:
        url = f"{self.base_url.rstrip('/')}/api/generate"
        payload = {
            "model": self.model,
            "prompt": prompt,
            "stream": False,
        }
        if system_prompt:
            payload["system"] = system_prompt

        async with httpx.AsyncClient(timeout=60.0) as client:
            resp = await client.post(url, json=payload)
            resp.raise_for_status()
            data = resp.json()
            return data.get("response", "")

    async def generate_structured(self, prompt: str, schema: Type[T], system_prompt: Optional[str] = None) -> T:
        schema_json = json.dumps(schema.model_json_schema())
        enforced_system = (
            f"{system_prompt or ''}\n\n"
            f"You MUST return ONLY valid JSON matching this schema, with no markdown code fences and no conversational text:\n"
            f"{schema_json}"
        )
        
        url = f"{self.base_url.rstrip('/')}/api/generate"
        payload = {
            "model": self.model,
            "prompt": prompt,
            "system": enforced_system,
            "format": "json",
            "stream": False
        }

        async with httpx.AsyncClient(timeout=90.0) as client:
            resp = await client.post(url, json=payload)
            resp.raise_for_status()
            raw_text = resp.json().get("response", "{}")
            parsed = json.loads(raw_text)
            return schema.model_validate(parsed)

