import asyncio
import json
import time
import uuid
from datetime import datetime, timezone
from unittest.mock import AsyncMock, patch
import httpx
import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.db import get_conn, set_setting
from app.agents.job_scraper import _extract_valid_emails, _compute_keyword_fit
from app.providers.router import ai_router, mask_key
from app.services.outreach_queue import outreach_queue
from app.api import agent_hub

client = TestClient(app)


def test_mask_key():
    assert mask_key("") == ""
    assert mask_key("short") == "***"
    assert mask_key("sk-or-v1-1234567890abcdef") == "sk-or-...cdef"


def test_extract_valid_emails_filters_noise():
    raw = "Reach out to founder@coolstartup.io or noreply@sentry.io or image@2x.png or jobs@acme.dev"
    emails = _extract_valid_emails(raw)
    assert emails == ["founder@coolstartup.io", "jobs@acme.dev"]


def test_compute_keyword_fit():
    assert _compute_keyword_fit("Looking for a Python FastAPI and Next.js engineer", ["python", "next.js", "rust"]) >= 80
    assert _compute_keyword_fit("Looking for a chef in Paris", ["python", "next.js"]) < 50


def test_sqlite_wal_indexes_and_migrations():
    with get_conn() as conn:
        mode = conn.execute("PRAGMA journal_mode;").fetchone()[0]
        assert str(mode).lower() == "wal"

        versions = {r["version"] for r in conn.execute("SELECT version FROM schema_migrations").fetchall()}
        assert 1 in versions and 2 in versions

        indexes = {
            r["name"] for r in conn.execute("SELECT name FROM sqlite_master WHERE type='index'").fetchall()
        }
        assert "idx_outreach_drafts_status" in indexes
        assert "idx_outreach_drafts_job_url" in indexes
        assert "idx_ai_providers_enabled_priority" in indexes


def test_hub_provider_crud_and_usage():
    res = client.post(
        "/api/v1/hub/providers",
        json={
            "name": "Test OpenRouter",
            "provider_type": "openrouter",
            "api_key": "sk-or-v1-testkey1234567890",
            "model": "google/gemini-2.0-flash-001",
            "role_tier": "writer",
            "priority": 1,
            "daily_token_limit": 50000,
            "daily_request_limit": 100,
        },
    )
    assert res.status_code == 200
    prov = res.json()
    assert prov["api_key_masked"] == "sk-or-...7890"
    assert "api_key" not in prov
    pid = prov["id"]

    usage_res = client.get("/api/v1/hub/usage")
    assert usage_res.status_code == 200
    assert usage_res.json()["total_providers"] >= 1

    del_res = client.delete(f"/api/v1/hub/providers/{pid}")
    assert del_res.status_code == 200
    assert del_res.json()["deleted"] is True


def test_concurrent_quota_reservation():
    prov = ai_router.upsert_provider(
        {
            "name": "Quota Cap Test",
            "provider_type": "openrouter",
            "api_key": "sk-or-v1-quotatest12345",
            "model": "google/gemini-2.0-flash-001",
            "role_tier": "writer",
            "priority": 0,
            "daily_token_limit": 100000,
            "daily_request_limit": 2,
            "enabled": True,
        }
    )
    pid = prov["id"]
    try:
        async def fake_call(p, prompt, system_prompt="", temperature=0.3):
            await asyncio.sleep(0.05)
            return "OK", 10

        async def run_parallel():
            with patch.object(ai_router, "_call_provider", side_effect=fake_call):
                tasks = [
                    ai_router.generate_with_fallback("hi", role_tier="writer")
                    for _ in range(5)
                ]
                return await asyncio.gather(*tasks)

        results = asyncio.run(run_parallel())
        used_provider = [r for r in results if r[1].startswith("Quota Cap Test")]
        not_used_provider = [r for r in results if not r[1].startswith("Quota Cap Test")]
        assert len(used_provider) == 2
        assert len(not_used_provider) == 3

        with get_conn() as conn:
            row = conn.execute("SELECT requests_today FROM ai_providers WHERE id = ?", (pid,)).fetchone()
            assert row["requests_today"] == 2
    finally:
        ai_router.delete_provider(pid)


def _insert_test_draft(email: str, status: str = "approved") -> str:
    did = f"test-draft-{uuid.uuid4().hex[:8]}"
    now = datetime.now(timezone.utc).isoformat()
    with get_conn() as conn:
        conn.execute(
            """
            INSERT INTO outreach_drafts (
                id, source, company_name, role_title, job_url, contact_email, contact_name,
                tags, scraped_summary, fit_score, fit_rationale, subject, body,
                provider_used, tokens_used, status, created_at
            ) VALUES (?, 'test', 'Acme Test', 'Engineer', '', ?, 'Founder', '[]', '', 90, '', 'Hello', 'Body', 'deterministic', 0, ?, ?)
            """,
            (did, email, status, now),
        )
    return did


def test_concurrent_email_send_and_duplicate_prevention():
    outreach_queue.update_mailer_config(
        {
            "sender_name": "Tanay",
            "sender_email": "sender@example.com",
            "gmail_app_password": "abcd efgh ijkl mnop",
            "daily_send_limit": 20,
        }
    )
    set_setting("sends_today", "0")
    did = _insert_test_draft("unique-founder@example.com", status="approved")
    try:
        smtp_calls = 0

        def fake_smtp(*args, **kwargs):
            nonlocal smtp_calls
            time.sleep(0.05)
            smtp_calls += 1

        async def run_concurrent_sends():
            with patch.object(outreach_queue, "_send_via_gmail_smtp", side_effect=fake_smtp):
                return await asyncio.gather(
                    outreach_queue.send_draft_async(did),
                    outreach_queue.send_draft_async(did),
                    outreach_queue.send_draft_async(did),
                )

        results = asyncio.run(run_concurrent_sends())
        successes = [r for r in results if r["success"]]
        assert len(successes) == 1
        assert smtp_calls == 1
        assert outreach_queue.get_draft(did)["status"] == "sent"
        assert outreach_queue.get_mailer_config()["sends_today"] == 1
    finally:
        outreach_queue.delete_draft(did)
        set_setting("sends_today", "0")


def test_smtp_failure_rolls_back_quota_and_marks_failed():
    outreach_queue.update_mailer_config(
        {
            "sender_name": "Tanay",
            "sender_email": "sender@example.com",
            "gmail_app_password": "abcd efgh ijkl mnop",
            "daily_send_limit": 20,
        }
    )
    set_setting("sends_today", "0")
    did = _insert_test_draft("fail-founder@example.com", status="approved")
    try:
        with patch.object(outreach_queue, "_send_via_gmail_smtp", side_effect=RuntimeError("Auth rejected")):
            res = asyncio.run(outreach_queue.send_draft_async(did))
        assert res["success"] is False
        draft = outreach_queue.get_draft(did)
        assert draft["status"] == "failed"
        assert draft["sending_started_at"] is None
        assert "Auth rejected" in (draft["error_message"] or "")
        assert outreach_queue.get_mailer_config()["sends_today"] == 0
    finally:
        outreach_queue.delete_draft(did)


def test_omniroute_registration_and_no_overwrite():
    existing = agent_hub.find_registered_omniroute()
    created_temp = False
    if not existing:
        with patch.object(
            agent_hub,
            "probe_omniroute",
            new=AsyncMock(return_value={"running": True, "url": "http://localhost:20128/v1", "models": ["omni/auto"]}),
        ), patch.object(ai_router, "test_provider", new=AsyncMock(return_value={"success": True, "reply": "READY", "tokens_used": 3})):
            res = client.post("/api/v1/hub/omniroute-connect")
            assert res.status_code == 200
            data = res.json()
            assert data["connected"] is True
            assert data["registered"] is True
            created_temp = True
            temp_id = data["provider"]["id"]

            # Calling again must NOT duplicate or overwrite
            res2 = client.post("/api/v1/hub/omniroute-connect")
            assert res2.status_code == 200
            assert res2.json()["provider"]["id"] == temp_id

    if created_temp:
        ai_router.delete_provider(temp_id)


def test_hub_mailer_config_and_drafts_list():
    cfg_res = client.post(
        "/api/v1/hub/mailer-config",
        json={"sender_name": "Tanay Tiwari", "daily_send_limit": 8},
    )
    assert cfg_res.status_code == 200
    assert cfg_res.json()["daily_send_limit"] == 8

    drafts_res = client.get("/api/v1/hub/drafts")
    assert drafts_res.status_code == 200
    assert isinstance(drafts_res.json(), list)


def test_timeout_and_429_fallback():
    p1 = ai_router.upsert_provider(
        {
            "name": "Timeout Primary",
            "provider_type": "openrouter",
            "api_key": "sk-or-v1-timeouttest123",
            "model": "google/gemini-2.0-flash-001",
            "role_tier": "qualifier",
            "priority": -10,
            "daily_token_limit": 50000,
            "daily_request_limit": 50,
            "enabled": True,
        }
    )
    p2 = ai_router.upsert_provider(
        {
            "name": "RateLimit Secondary",
            "provider_type": "gemini",
            "api_key": "AIza-ratelimittest12345",
            "model": "gemini-2.0-flash",
            "role_tier": "qualifier",
            "priority": -5,
            "daily_token_limit": 50000,
            "daily_request_limit": 50,
            "enabled": True,
        }
    )
    p3 = ai_router.upsert_provider(
        {
            "name": "Healthy Tertiary",
            "provider_type": "openai",
            "api_key": "sk-healthytest12345678",
            "model": "gpt-4o-mini",
            "role_tier": "qualifier",
            "priority": -1,
            "daily_token_limit": 50000,
            "daily_request_limit": 50,
            "enabled": True,
        }
    )
    try:
        async def fake_call(prov, prompt, system_prompt="", temperature=0.3):
            if prov["id"] == p1["id"]:
                raise httpx.TimeoutException("Request timed out")
            if prov["id"] == p2["id"]:
                req = httpx.Request("POST", "https://example.com/v1/chat/completions")
                resp = httpx.Response(429, request=req, text="Rate limit exceeded")
                raise httpx.HTTPStatusError("429", request=req, response=resp)
            return "FALLBACK_OK", 25

        with patch.object(ai_router, "_call_provider", side_effect=fake_call):
            text, label, tokens = asyncio.run(
                ai_router.generate_with_fallback("Assess fit", role_tier="qualifier")
            )

        assert text == "FALLBACK_OK"
        assert label.startswith("Healthy Tertiary")
        assert tokens == 25

        with get_conn() as conn:
            r1 = conn.execute("SELECT cooldown_until, last_error FROM ai_providers WHERE id = ?", (p1["id"],)).fetchone()
            r2 = conn.execute("SELECT cooldown_until, last_error FROM ai_providers WHERE id = ?", (p2["id"],)).fetchone()
            assert r1["cooldown_until"] is not None
            assert "timed out" in (r1["last_error"] or "").lower()
            assert r2["cooldown_until"] is not None
            assert "HTTP 429" in (r2["last_error"] or "")
    finally:
        ai_router.delete_provider(p1["id"])
        ai_router.delete_provider(p2["id"])
        ai_router.delete_provider(p3["id"])


def test_token_limit_exhaustion_skips_provider():
    p_exhausted = ai_router.upsert_provider(
        {
            "name": "Token Exhausted",
            "provider_type": "openrouter",
            "api_key": "sk-or-v1-exhausted1234",
            "model": "google/gemini-2.0-flash-001",
            "role_tier": "qualifier",
            "priority": -20,
            "daily_token_limit": 100,
            "daily_request_limit": 50,
            "enabled": True,
        }
    )
    try:
        with get_conn() as conn:
            conn.execute("UPDATE ai_providers SET tokens_used_today = 100 WHERE id = ?", (p_exhausted["id"],))
        assert ai_router._reserve_request_slot(p_exhausted["id"]) is False
        candidates = ai_router._select_candidates(role_tier="qualifier")
        assert all(c["id"] != p_exhausted["id"] for c in candidates)
    finally:
        ai_router.delete_provider(p_exhausted["id"])


def test_structured_qualification_and_outreach_draft_pending_review():
    from app.agents.job_scraper import job_scraper

    opp = {
        "source": "hn_hiring",
        "company_name": "NovaAI Labs",
        "role_title": "Contract Full-Stack Engineer (Next.js + FastAPI)",
        "job_url": "https://news.ycombinator.com/item?id=999999",
        "contact_email": "founder@novaai.example",
        "contact_name": "Alex",
        "tags": ["python", "next.js", "fastapi"],
        "summary": "Looking for a freelance engineer to build our FastAPI + Next.js dashboard.",
        "fit_score": 92,
    }
    mocked_json = json.dumps(
        {
            "subject": "Contract Next.js + FastAPI support for NovaAI Labs",
            "body": "Hi Alex,\n\nI saw NovaAI Labs is looking for a contract full-stack engineer...",
            "fit_rationale": "Strong match on Python, FastAPI, and Next.js freelance stack.",
        }
    )

    with patch.object(
        ai_router,
        "generate_with_fallback",
        new=AsyncMock(return_value=(mocked_json, "Cloud Mock (gemini-2.0-flash)", 140)),
    ):
        draft = asyncio.run(
            job_scraper._draft_outreach_for_opportunity(
                opp,
                {"sender_name": "Tanay Tiwari", "portfolio_url": "https://github.com/tiwaritanay01"},
                use_ai=True,
            )
        )

    assert draft["status"] == "pending_review"
    assert draft["subject"] == "Contract Next.js + FastAPI support for NovaAI Labs"
    assert "FastAPI" in draft["fit_rationale"]
    assert draft["tokens_used"] == 140

