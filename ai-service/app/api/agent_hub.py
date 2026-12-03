import os
from typing import Any, Dict, List, Optional
import httpx
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from ..db import get_conn

from ..providers.router import ai_router
from ..agents.job_scraper import job_scraper
from ..services.outreach_queue import outreach_queue

router = APIRouter(prefix="/api/v1/hub", tags=["Agent Hub & Outreach"])


class ProviderUpsertRequest(BaseModel):
    id: Optional[str] = None
    name: str
    provider_type: str = Field(..., description="openrouter | gemini | openai | anthropic | ollama | custom")
    api_key: Optional[str] = ""
    base_url: Optional[str] = None
    model: Optional[str] = None
    role_tier: str = Field(default="general", description="scraper | qualifier | writer | general")
    priority: int = 10
    daily_token_limit: int = 100000
    daily_request_limit: int = 200
    enabled: bool = True


class ScrapeRequest(BaseModel):
    sources: List[str] = Field(default_factory=lambda: ["hn_hiring", "remotive", "remoteok"])
    keywords: List[str] = Field(default_factory=lambda: ["python", "next.js", "react", "fastapi", "ai", "remote"])
    custom_urls: List[str] = Field(default_factory=list)
    max_results: int = Field(default=12, ge=1, le=40)
    use_ai_drafting: bool = True


class DraftUpdateRequest(BaseModel):
    subject: Optional[str] = None
    body: Optional[str] = None
    contact_email: Optional[str] = None
    contact_name: Optional[str] = None
    status: Optional[str] = None


class MailerConfigRequest(BaseModel):
    sender_name: Optional[str] = None
    sender_email: Optional[str] = None
    gmail_app_password: Optional[str] = None
    portfolio_url: Optional[str] = None
    sender_bio: Optional[str] = None
    daily_send_limit: Optional[int] = Field(default=None, ge=1, le=100)


# --- Multi-AI Provider Pool & Token Usage ---

@router.get("/providers")
async def list_providers():
    return ai_router.list_providers()


@router.post("/providers")
async def upsert_provider(req: ProviderUpsertRequest):
    return ai_router.upsert_provider(req.model_dump())


@router.delete("/providers/{provider_id}")
async def delete_provider(provider_id: str):
    if not ai_router.delete_provider(provider_id):
        raise HTTPException(status_code=404, detail="Provider not found")
    return {"deleted": True}


@router.post("/providers/{provider_id}/test")
async def test_provider(provider_id: str):
    return await ai_router.test_provider(provider_id)


@router.get("/usage")
async def get_usage_summary():
    usage = ai_router.get_usage_summary()
    mailer = outreach_queue.get_mailer_config()
    usage["mailer"] = mailer
    return usage


def _get_omniroute_api_key() -> str:
    env_key = os.getenv("OMNIROUTE_API_KEY", "").strip()
    if env_key:
        return env_key
    with get_conn() as conn:
        row = conn.execute(
            "SELECT api_key FROM ai_providers WHERE provider_type = 'omniroute' AND api_key != '' ORDER BY priority ASC LIMIT 1"
        ).fetchone()
        return row["api_key"] if row else ""


async def probe_omniroute() -> Dict[str, Any]:
    """Checks OmniRoute /api/health and /v1/models, distinguishing connection failure, timeout, 401 auth, and 200 OK."""
    base = "http://127.0.0.1:20128"
    healthy = False
    try:
        async with httpx.AsyncClient(timeout=3.0) as client:
            try:
                h_resp = await client.get(f"{base}/api/health")
                if h_resp.status_code == 200 and h_resp.json().get("status") == "ok":
                    healthy = True
            except Exception:
                pass

            headers = {}
            api_key = _get_omniroute_api_key()
            if api_key:
                headers["Authorization"] = f"Bearer {api_key}"

            m_resp = await client.get(f"{base}/v1/models", headers=headers)
            if m_resp.status_code == 200:
                data = m_resp.json()
                models = [m.get("id") for m in data.get("data", []) if isinstance(m, dict) and m.get("id")]
                return {
                    "running": True,
                    "auth_required": False,
                    "url": "http://localhost:20128/v1",
                    "models": models[:25],
                    "status_code": 200,
                }
            if m_resp.status_code == 401:
                return {
                    "running": True,
                    "auth_required": True,
                    "url": "http://localhost:20128/v1",
                    "models": [],
                    "status_code": 401,
                    "detail": "OmniRoute is running, but /v1/models requires an OmniRoute API key.",
                }
            return {
                "running": healthy,
                "auth_required": False,
                "url": "http://localhost:20128/v1",
                "models": [],
                "status_code": m_resp.status_code,
                "detail": f"HTTP {m_resp.status_code} from /v1/models",
            }
    except httpx.TimeoutException:
        return {
            "running": healthy,
            "auth_required": False,
            "url": "http://localhost:20128/v1",
            "models": [],
            "detail": "Timed out querying OmniRoute /v1/models",
        }
    except Exception as e:
        return {
            "running": healthy,
            "auth_required": False,
            "url": "http://localhost:20128/v1",
            "models": [],
            "detail": str(e),
        }


def seed_env_credentials() -> None:
    """Seeds cloud AI keys and Gmail SMTP config from environment variables if not already stored."""
    existing_types = {p["provider_type"] for p in ai_router.list_providers()}
    env_providers = [
        ("GROQ_API_KEY", "groq", "Groq GPT-OSS 20B", "writer", 1),
        ("GEMINI_API_KEY", "gemini", "Google Gemini 3.5 Flash Lite", "qualifier", 2),
        ("OPENROUTER_API_KEY", "openrouter", "OpenRouter", "general", 3),
        ("OPENAI_API_KEY", "openai", "OpenAI", "general", 4),
    ]
    for env_var, ptype, name, tier, prio in env_providers:
        val = os.getenv(env_var, "").strip()
        if val and ptype not in existing_types:
            ai_router.upsert_provider(
                {
                    "name": name,
                    "provider_type": ptype,
                    "api_key": val,
                    "role_tier": tier,
                    "priority": prio,
                    "daily_token_limit": 150000,
                    "daily_request_limit": 500,
                    "enabled": True,
                }
            )

    from ..db import get_all_settings, set_setting
    cur = get_all_settings()
    if os.getenv("SENDER_EMAIL", "").strip() and not cur.get("sender_email"):
        set_setting("sender_email", os.getenv("SENDER_EMAIL", "").strip())
    if os.getenv("GMAIL_APP_PASSWORD", "").strip() and not cur.get("gmail_app_password"):
        set_setting("gmail_app_password", os.getenv("GMAIL_APP_PASSWORD", "").strip().replace(" ", ""))
    if os.getenv("SENDER_NAME", "").strip():
        set_setting("sender_name", os.getenv("SENDER_NAME", "").strip())
    if os.getenv("PORTFOLIO_URL", "").strip():
        set_setting("portfolio_url", os.getenv("PORTFOLIO_URL", "").strip())


def find_registered_omniroute() -> Optional[Dict[str, Any]]:
    for p in ai_router.list_providers():
        if p["provider_type"] == "omniroute" or p["base_url"].rstrip("/") == "http://localhost:20128/v1":
            return p
    return None


async def ensure_omniroute_registered() -> Dict[str, Any]:
    """Registers Local OmniRoute if running and not already present; never overwrites existing config."""
    status = await probe_omniroute()
    existing = find_registered_omniroute()
    if existing:
        return {**status, "registered": True, "provider": existing}
    if not status["running"]:
        return {**status, "registered": False, "provider": None}

    models = status.get("models") or []
    chosen_model = models[0] if models else "auto"
    created = ai_router.upsert_provider(
        {
            "name": "Local OmniRoute",
            "provider_type": "omniroute",
            "api_key": "",
            "base_url": "http://localhost:20128/v1",
            "model": chosen_model,
            "role_tier": "general",
            "priority": 1,
            "daily_token_limit": 250000,
            "daily_request_limit": 500,
            "enabled": True,
        }
    )
    return {**status, "registered": True, "provider": created}


@router.get("/omniroute-status")
async def check_omniroute_status():
    """Checks if local OmniRoute server (default port 20128) is running, lists models, and reports registration."""
    status = await probe_omniroute()
    existing = find_registered_omniroute()
    return {**status, "registered": existing is not None, "provider": existing}


@router.post("/omniroute-connect")
async def connect_and_test_omniroute():
    """Ensures Local OmniRoute is registered without overwriting existing config, and tests actual inference."""
    reg = await ensure_omniroute_registered()
    if not reg["running"] or not reg.get("provider"):
        return {
            "connected": False,
            "running": reg["running"],
            "registered": False,
            "models": reg.get("models", []),
            "message": "Local OmniRoute is not reachable on http://127.0.0.1:20128. Start it with: omniroute serve --no-open",
        }
    test_res = await ai_router.test_provider(reg["provider"]["id"])
    return {
        "connected": bool(test_res.get("success")),
        "running": True,
        "registered": True,
        "models": reg.get("models", []),
        "provider": reg["provider"],
        "inference_test": test_res,
    }


# --- Automated Web Scraper & Outreach Drafting ---

@router.post("/scrape")
async def run_scrape(req: ScrapeRequest):
    return await job_scraper.run_discovery_pipeline(
        sources=req.sources,
        keywords=req.keywords,
        custom_urls=req.custom_urls,
        max_results=req.max_results,
        use_ai_drafting=req.use_ai_drafting,
    )


# --- Outreach Draft & Review Queue ---

@router.get("/drafts")
async def list_drafts(status: Optional[str] = None):
    return outreach_queue.list_drafts(status=status)


@router.patch("/drafts/{draft_id}")
async def update_draft(draft_id: str, req: DraftUpdateRequest):
    updated = outreach_queue.update_draft(draft_id, req.model_dump(exclude_none=True))
    if not updated:
        raise HTTPException(status_code=404, detail="Draft not found")
    return updated


@router.delete("/drafts/{draft_id}")
async def delete_draft(draft_id: str):
    if not outreach_queue.delete_draft(draft_id):
        raise HTTPException(status_code=404, detail="Draft not found")
    return {"deleted": True}


@router.post("/drafts/{draft_id}/send")
async def send_single_draft(draft_id: str):
    return await outreach_queue.send_draft_async(draft_id)


@router.post("/drafts/batch-send")
async def batch_send_drafts():
    return await outreach_queue.batch_send_approved_async()


# --- Gmail SMTP & Sender Profile Settings ---

@router.get("/mailer-config")
async def get_mailer_config():
    return outreach_queue.get_mailer_config()


@router.post("/mailer-config")
async def update_mailer_config(req: MailerConfigRequest):
    return outreach_queue.update_mailer_config(req.model_dump(exclude_none=True))
