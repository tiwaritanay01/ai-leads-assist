import json
import uuid
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, List, Optional, Tuple
import httpx
from ..db import get_conn, reset_provider_daily_counters_if_needed


PROVIDER_DEFAULTS: Dict[str, Dict[str, str]] = {
    "omniroute": {
        "base_url": "http://localhost:20128/v1",
        "model": "auto",
    },
    "openrouter": {
        "base_url": "https://openrouter.ai/api/v1",
        "model": "google/gemini-2.0-flash-001",
    },
    "gemini": {
        "base_url": "https://generativelanguage.googleapis.com/v1beta/openai",
        "model": "gemini-3.5-flash-lite",
    },
    "groq": {
        "base_url": "https://api.groq.com/openai/v1",
        "model": "openai/gpt-oss-20b",
    },
    "openai": {
        "base_url": "https://api.openai.com/v1",
        "model": "gpt-4o-mini",
    },
    "anthropic": {
        "base_url": "https://api.anthropic.com/v1",
        "model": "claude-3-5-haiku-latest",
    },
    "ollama": {
        "base_url": "http://localhost:11434/v1",
        "model": "llama3.2:latest",
    },
    "custom": {
        "base_url": "https://openrouter.ai/api/v1",
        "model": "meta-llama/llama-3.3-70b-instruct:free",
    },
}


def mask_key(key: str) -> str:
    if not key:
        return ""
    if len(key) <= 10:
        return "***"
    return f"{key[:6]}...{key[-4:]}"


def _row_to_public_dict(row: Any) -> Dict[str, Any]:
    d = dict(row)
    d["api_key_masked"] = mask_key(d.pop("api_key", ""))
    d["has_key"] = bool(d["api_key_masked"]) or d["provider_type"] in ("ollama", "omniroute")
    d["enabled"] = bool(d["enabled"])
    return d


class MultiAIRouter:
    """Routes AI requests across OpenRouter, Gemini, OpenAI, Anthropic, Ollama, and custom referral keys with quota caps & fallback."""

    def list_providers(self) -> List[Dict[str, Any]]:
        reset_provider_daily_counters_if_needed()
        with get_conn() as conn:
            rows = conn.execute(
                "SELECT * FROM ai_providers ORDER BY priority ASC, created_at ASC"
            ).fetchall()
        return [_row_to_public_dict(r) for r in rows]

    def upsert_provider(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        reset_provider_daily_counters_if_needed()
        pid = payload.get("id") or f"prov-{uuid.uuid4().hex[:10]}"
        ptype = (payload.get("provider_type") or "openrouter").lower().strip()
        defaults = PROVIDER_DEFAULTS.get(ptype, PROVIDER_DEFAULTS["custom"])

        now = datetime.now(timezone.utc).isoformat()
        today = datetime.now(timezone.utc).date().isoformat()

        with get_conn() as conn:
            existing = conn.execute("SELECT * FROM ai_providers WHERE id = ?", (pid,)).fetchone()
            api_key = payload.get("api_key")
            if existing and (api_key is None or api_key == "" or "..." in api_key):
                api_key = existing["api_key"]

            name = payload.get("name") or (existing["name"] if existing else f"{ptype.title()} Worker")
            base_url = (payload.get("base_url") or (existing["base_url"] if existing else defaults["base_url"])).rstrip("/")
            model = payload.get("model") or (existing["model"] if existing else defaults["model"])
            role_tier = payload.get("role_tier") or (existing["role_tier"] if existing else "general")
            priority = int(payload.get("priority", existing["priority"] if existing else 10))
            daily_token_limit = int(payload.get("daily_token_limit", existing["daily_token_limit"] if existing else 100000))
            daily_request_limit = int(payload.get("daily_request_limit", existing["daily_request_limit"] if existing else 200))
            enabled = 1 if payload.get("enabled", bool(existing["enabled"]) if existing else True) else 0

            if existing:
                conn.execute(
                    """
                    UPDATE ai_providers
                    SET name=?, provider_type=?, api_key=?, base_url=?, model=?, role_tier=?,
                        priority=?, daily_token_limit=?, daily_request_limit=?, enabled=?, cooldown_until=NULL, last_error=NULL
                    WHERE id=?
                    """,
                    (name, ptype, api_key or "", base_url, model, role_tier, priority, daily_token_limit, daily_request_limit, enabled, pid),
                )
            else:
                conn.execute(
                    """
                    INSERT INTO ai_providers (
                        id, name, provider_type, api_key, base_url, model, role_tier,
                        priority, daily_token_limit, daily_request_limit,
                        tokens_used_today, requests_today, last_reset_date, enabled, created_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, ?, ?, ?)
                    """,
                    (pid, name, ptype, api_key or "", base_url, model, role_tier, priority, daily_token_limit, daily_request_limit, today, enabled, now),
                )
            row = conn.execute("SELECT * FROM ai_providers WHERE id = ?", (pid,)).fetchone()
        return _row_to_public_dict(row)

    def delete_provider(self, pid: str) -> bool:
        with get_conn() as conn:
            cur = conn.execute("DELETE FROM ai_providers WHERE id = ?", (pid,))
            return cur.rowcount > 0

    def _select_candidates(self, role_tier: str = "general") -> List[Dict[str, Any]]:
        reset_provider_daily_counters_if_needed()
        now_iso = datetime.now(timezone.utc).isoformat()
        with get_conn() as conn:
            rows = conn.execute(
                "SELECT * FROM ai_providers WHERE enabled = 1 ORDER BY priority ASC"
            ).fetchall()

        eligible: List[Tuple[int, Dict[str, Any]]] = []
        for r in rows:
            d = dict(r)
            if d["provider_type"] not in ("ollama", "omniroute") and not d["api_key"]:
                continue
            if d["tokens_used_today"] >= d["daily_token_limit"]:
                continue
            if d["requests_today"] >= d["daily_request_limit"]:
                continue
            if d["cooldown_until"] and d["cooldown_until"] > now_iso:
                continue

            # Exact role_tier match gets tier_rank 0, 'general' gets 1, others get 2
            if d["role_tier"] == role_tier:
                tier_rank = 0
            elif d["role_tier"] == "general":
                tier_rank = 1
            else:
                tier_rank = 2
            eligible.append((tier_rank, d))

        eligible.sort(key=lambda item: (item[0], item[1]["priority"]))
        return [item[1] for item in eligible]

    def _reserve_request_slot(self, pid: str) -> bool:
        """Atomically reserves 1 request slot if provider is enabled, under caps, and not in cooldown."""
        now_iso = datetime.now(timezone.utc).isoformat()
        with get_conn() as conn:
            conn.execute("BEGIN IMMEDIATE")
            cur = conn.execute(
                """
                UPDATE ai_providers
                SET requests_today = requests_today + 1
                WHERE id = ?
                  AND enabled = 1
                  AND requests_today < daily_request_limit
                  AND tokens_used_today < daily_token_limit
                  AND (cooldown_until IS NULL OR cooldown_until <= ?)
                """,
                (pid, now_iso),
            )
            return cur.rowcount == 1

    def _record_usage(self, pid: str, tokens: int, increment_request: bool = False) -> None:
        req_inc = 1 if increment_request else 0
        with get_conn() as conn:
            conn.execute(
                """
                UPDATE ai_providers
                SET tokens_used_today = tokens_used_today + ?,
                    requests_today = requests_today + ?,
                    last_error = NULL
                WHERE id = ?
                """,
                (max(0, tokens), req_inc, pid),
            )

    def _mark_cooldown(self, pid: str, error_msg: str, minutes: int = 5) -> None:
        until = (datetime.now(timezone.utc) + timedelta(minutes=minutes)).isoformat()
        with get_conn() as conn:
            conn.execute(
                "UPDATE ai_providers SET cooldown_until = ?, last_error = ? WHERE id = ?",
                (until, error_msg[:300], pid),
            )

    async def _call_provider(
        self, prov: Dict[str, Any], prompt: str, system_prompt: str = "", temperature: float = 0.3
    ) -> Tuple[str, int]:
        ptype = prov["provider_type"]
        base_url = prov["base_url"].rstrip("/")
        model = prov["model"]
        api_key = prov["api_key"]

        if ptype == "anthropic":
            url = f"{base_url}/messages"
            headers = {
                "x-api-key": api_key,
                "anthropic-version": "2023-06-01",
                "content-type": "application/json",
            }
            payload: Dict[str, Any] = {
                "model": model,
                "max_tokens": 1024,
                "temperature": temperature,
                "messages": [{"role": "user", "content": prompt}],
            }
            if system_prompt:
                payload["system"] = system_prompt

            async with httpx.AsyncClient(timeout=45.0) as client:
                resp = await client.post(url, json=payload, headers=headers)
                resp.raise_for_status()
                data = resp.json()
                text = data["content"][0]["text"]
                usage = data.get("usage", {})
                tokens = int(usage.get("input_tokens", 0)) + int(usage.get("output_tokens", 0))
                return text, tokens or (len(prompt) + len(text)) // 4

        # OpenAI-compatible path (OpenRouter, Gemini OpenAI endpoint, OpenAI, Ollama /v1, Custom)
        url = f"{base_url}/chat/completions"
        headers = {"Content-Type": "application/json"}
        if api_key:
            headers["Authorization"] = f"Bearer {api_key}"
        if ptype == "openrouter":
            headers["HTTP-Referer"] = "http://localhost:3000"
            headers["X-Title"] = "AI Leads Assistant Hub"

        messages = []
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})
        messages.append({"role": "user", "content": prompt})

        payload = {
            "model": model,
            "messages": messages,
            "temperature": temperature,
        }
        async with httpx.AsyncClient(timeout=45.0) as client:
            resp = await client.post(url, json=payload, headers=headers)
            resp.raise_for_status()
            data = resp.json()
            text = data["choices"][0]["message"]["content"]
            usage = data.get("usage", {})
            tokens = int(usage.get("total_tokens", 0))
            return text, tokens or (len(prompt) + len(text)) // 4

    async def generate_with_fallback(
        self, prompt: str, system_prompt: str = "", role_tier: str = "general", temperature: float = 0.3
    ) -> Tuple[Optional[str], str, int]:
        """Returns (text_or_none, provider_label, tokens_used). Never raises if pool is empty; caller can fall back to deterministic."""
        candidates = self._select_candidates(role_tier=role_tier)
        for prov in candidates:
            if not self._reserve_request_slot(prov["id"]):
                continue
            try:
                text, tokens = await self._call_provider(prov, prompt, system_prompt, temperature)
                self._record_usage(prov["id"], tokens, increment_request=False)
                return text, f"{prov['name']} ({prov['model']})", tokens
            except httpx.HTTPStatusError as e:
                code = e.response.status_code
                cooldown = 15 if code == 429 else 5
                self._mark_cooldown(prov["id"], f"HTTP {code}: {e.response.text[:160]}", minutes=cooldown)
            except Exception as e:
                self._mark_cooldown(prov["id"], str(e), minutes=5)
        return None, "deterministic", 0

    async def test_provider(self, pid: str) -> Dict[str, Any]:
        with get_conn() as conn:
            row = conn.execute("SELECT * FROM ai_providers WHERE id = ?", (pid,)).fetchone()
        if not row:
            return {"success": False, "message": "Provider not found"}
        prov = dict(row)
        try:
            text, tokens = await self._call_provider(
                prov,
                prompt="Reply with the single word: READY",
                system_prompt="You are a health check.",
                temperature=0.0,
            )
            self._record_usage(pid, tokens, increment_request=True)
            return {"success": True, "reply": text.strip()[:120], "tokens_used": tokens}
        except Exception as e:
            self._mark_cooldown(pid, str(e), minutes=1)
            return {"success": False, "message": str(e)}

    def get_usage_summary(self) -> Dict[str, Any]:
        providers = self.list_providers()
        total_tokens = sum(p["tokens_used_today"] for p in providers)
        total_limit = sum(p["daily_token_limit"] for p in providers if p["enabled"])
        total_requests = sum(p["requests_today"] for p in providers)
        active_count = sum(1 for p in providers if p["enabled"] and p["has_key"] and not p["cooldown_until"])
        return {
            "total_providers": len(providers),
            "active_providers": active_count,
            "tokens_used_today": total_tokens,
            "daily_token_capacity": total_limit,
            "requests_today": total_requests,
            "providers": providers,
        }


ai_router = MultiAIRouter()
