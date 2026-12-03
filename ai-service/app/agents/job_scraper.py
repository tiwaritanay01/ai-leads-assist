import asyncio
import html
import json
import re
import uuid
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
import httpx
from bs4 import BeautifulSoup

from .enricher import validate_safe_url
from ..db import get_all_settings, get_conn
from ..providers.router import ai_router

EMAIL_RE = re.compile(r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}")
IGNORED_EMAIL_PARTS = ("noreply", "no-reply", "sentry", "example.com", "wixpress", "test@", "@2x")


def _clean_html_text(raw: str, max_chars: int = 1200) -> str:
    if not raw:
        return ""
    unescaped = html.unescape(raw)
    soup = BeautifulSoup(unescaped, "html.parser")
    for tag in soup(["script", "style", "noscript"]):
        tag.decompose()
    text = re.sub(r"\s+", " ", soup.get_text(" ")).strip()
    return text[:max_chars]


def _extract_valid_emails(text: str) -> List[str]:
    if not text:
        return []
    found = []
    for match in EMAIL_RE.findall(text):
        lower = match.lower()
        if any(bad in lower for bad in IGNORED_EMAIL_PARTS):
            continue
        if lower.endswith((".png", ".jpg", ".jpeg", ".gif", ".svg", ".webp", ".css", ".js")):
            continue
        if match not in found:
            found.append(match)
    return found


def _compute_keyword_fit(text: str, keywords: List[str]) -> int:
    if not keywords:
        return 70
    lower = text.lower()
    hits = sum(1 for kw in keywords if kw.strip().lower() in lower)
    if hits == 0:
        return 35
    return min(98, 55 + hits * 15)


class JobAndFounderScraper:
    """Scrapes public remote/freelance job boards and startup threads, extracts founder/hiring emails, and drafts cold outreach."""

    HEADERS = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"
    }

    async def _scrape_remotive(self, keywords: List[str], limit: int = 15) -> List[Dict[str, Any]]:
        url = "https://remotive.com/api/remote-jobs?category=software-dev&limit=30"
        results: List[Dict[str, Any]] = []
        try:
            async with httpx.AsyncClient(timeout=12.0, headers=self.HEADERS) as client:
                resp = await client.get(url)
                resp.raise_for_status()
                jobs = resp.json().get("jobs", [])
                for job in jobs:
                    title = job.get("title", "")
                    company = job.get("company_name", "Unknown Company")
                    desc_raw = job.get("description", "")
                    desc = _clean_html_text(desc_raw, 1000)
                    tags = job.get("tags") or []
                    combined = f"{title} {company} {desc} {' '.join(tags)}"
                    fit = _compute_keyword_fit(combined, keywords)
                    if keywords and fit < 50:
                        continue
                    emails = _extract_valid_emails(html.unescape(desc_raw))
                    results.append(
                        {
                            "source": "remotive",
                            "company_name": company,
                            "role_title": title,
                            "job_url": job.get("url", ""),
                            "contact_email": emails[0] if emails else "",
                            "contact_name": "Hiring Team",
                            "tags": tags[:6],
                            "summary": desc[:500],
                            "fit_score": fit,
                        }
                    )
                    if len(results) >= limit:
                        break
        except Exception:
            pass
        return results

    async def _scrape_remoteok(self, keywords: List[str], limit: int = 15) -> List[Dict[str, Any]]:
        url = "https://remoteok.com/api"
        results: List[Dict[str, Any]] = []
        try:
            async with httpx.AsyncClient(timeout=12.0, headers=self.HEADERS) as client:
                resp = await client.get(url)
                resp.raise_for_status()
                data = resp.json()
                jobs = [item for item in data if isinstance(item, dict) and item.get("position")]
                for job in jobs[:40]:
                    title = job.get("position", "")
                    company = job.get("company", "Unknown Company")
                    desc_raw = job.get("description", "")
                    desc = _clean_html_text(desc_raw, 1000)
                    tags = job.get("tags") or []
                    combined = f"{title} {company} {desc} {' '.join(tags)}"
                    fit = _compute_keyword_fit(combined, keywords)
                    if keywords and fit < 50:
                        continue
                    emails = _extract_valid_emails(html.unescape(desc_raw))
                    apply_url = job.get("apply_url") or job.get("url") or ""
                    results.append(
                        {
                            "source": "remoteok",
                            "company_name": company,
                            "role_title": title,
                            "job_url": apply_url,
                            "contact_email": emails[0] if emails else "",
                            "contact_name": "Hiring Team",
                            "tags": tags[:6],
                            "summary": desc[:500],
                            "fit_score": fit,
                        }
                    )
                    if len(results) >= limit:
                        break
        except Exception:
            pass
        return results

    async def _scrape_hn_hiring(self, keywords: List[str], limit: int = 15) -> List[Dict[str, Any]]:
        """Fetches recent Hacker News hiring comments that often contain direct founder/CTO emails."""
        results: List[Dict[str, Any]] = []
        try:
            async with httpx.AsyncClient(timeout=12.0, headers=self.HEADERS) as client:
                # Find latest "Who is hiring" story
                story_resp = await client.get(
                    "https://hn.algolia.com/api/v1/search_by_date?query=%22Ask%20HN%3A%20Who%20is%20hiring%22&tags=story&hitsPerPage=3"
                )
                story_resp.raise_for_status()
                stories = story_resp.json().get("hits", [])
                if not stories:
                    return results
                story_id = stories[0].get("objectID")
                comments_resp = await client.get(
                    f"https://hn.algolia.com/api/v1/search_by_date?tags=comment,story_{story_id}&hitsPerPage=60"
                )
                comments_resp.raise_for_status()
                for hit in comments_resp.json().get("hits", []):
                    raw_text = hit.get("comment_text") or ""
                    clean = _clean_html_text(raw_text, 900)
                    emails = _extract_valid_emails(html.unescape(raw_text))
                    if not emails and "remote" not in clean.lower():
                        continue
                    fit = _compute_keyword_fit(clean, keywords)
                    if keywords and fit < 50 and not emails:
                        continue
                    first_line = clean.split("|")[0].strip()[:80] or "HN Startup"
                    company = first_line.split("(")[0].strip()[:50]
                    results.append(
                        {
                            "source": "hn_hiring",
                            "company_name": company,
                            "role_title": "Engineering / Freelance Inquiry (HN)",
                            "job_url": f"https://news.ycombinator.com/item?id={hit.get('objectID')}",
                            "contact_email": emails[0] if emails else "",
                            "contact_name": hit.get("author") or "Founder / Hiring Lead",
                            "tags": [kw for kw in keywords if kw.lower() in clean.lower()][:5],
                            "summary": clean[:500],
                            "fit_score": min(99, fit + (10 if emails else 0)),
                        }
                    )
                    if len(results) >= limit:
                        break
        except Exception:
            pass
        return results

    async def _scrape_custom_url(self, url: str, keywords: List[str]) -> Optional[Dict[str, Any]]:
        is_safe, reason = validate_safe_url(url)
        if not is_safe:
            return None
        try:
            async with httpx.AsyncClient(timeout=10.0, follow_redirects=True, headers=self.HEADERS) as client:
                resp = await client.get(url)
                resp.raise_for_status()
                soup = BeautifulSoup(resp.text, "html.parser")
                title = soup.title.string.strip()[:80] if soup.title and soup.title.string else url
                mailto_emails = [
                    a["href"].replace("mailto:", "").split("?")[0].strip()
                    for a in soup.find_all("a", href=True)
                    if a["href"].lower().startswith("mailto:")
                ]
                text = _clean_html_text(resp.text, 1200)
                text_emails = _extract_valid_emails(resp.text)
                all_emails = [e for e in (mailto_emails + text_emails) if e]
                return {
                    "source": "custom_url",
                    "company_name": title.split("-")[0].split("|")[0].strip()[:60] or url,
                    "role_title": "Direct Company / Job Page",
                    "job_url": url,
                    "contact_email": all_emails[0] if all_emails else "",
                    "contact_name": "Founder / Team",
                    "tags": [kw for kw in keywords if kw.lower() in text.lower()][:5],
                    "summary": text[:500],
                    "fit_score": _compute_keyword_fit(text, keywords),
                }
        except Exception:
            return None

    async def _draft_outreach_for_opportunity(
        self, opp: Dict[str, Any], settings_map: Dict[str, str], use_ai: bool = True
    ) -> Dict[str, Any]:
        sender_name = settings_map.get("sender_name", "Tanay Tiwari")
        portfolio_url = settings_map.get("portfolio_url", "https://github.com/tiwaritanay01")
        sender_bio = settings_map.get(
            "sender_bio",
            "Full-Stack Software Engineer (Next.js, React, Python, FastAPI, AI Automation)",
        )

        company = opp["company_name"]
        role = opp["role_title"]
        contact = opp.get("contact_name") or "team"
        summary = opp.get("summary", "")

        subject = f"{role} — Freelance / Contract Engineering Support for {company}"
        body = (
            f"Hi {contact},\n\n"
            f"I saw {company}'s listing for {role} and wanted to reach out directly. "
            f"I'm {sender_name}, a {sender_bio}.\n\n"
            f"I've shipped production full-stack platforms, FastAPI/Python backends, and AI automation pipelines "
            f"that help teams move fast without adding full-time overhead. You can review my work here: {portfolio_url}.\n\n"
            f"If you're open to freelance or remote contract support on this, I'd love to share relevant examples "
            f"or jump on a quick 10-minute call this week.\n\n"
            f"Best regards,\n{sender_name}\n{portfolio_url}"
        )
        provider_used = "deterministic"
        tokens_used = 0
        rationale = f"Matched keywords: {', '.join(opp.get('tags') or ['software engineering'])}"

        if use_ai:
            sys_prompt = (
                "You are an experienced freelance software engineer writing a short, authentic, high-signal cold email "
                "to a founder or hiring lead. Keep it under 140 words, zero fluff, no fake flattery. "
                "Output valid JSON with keys: subject, body, fit_rationale."
            )
            user_prompt = (
                f"Sender: {sender_name} ({sender_bio})\n"
                f"Portfolio: {portfolio_url}\n"
                f"Target Company: {company}\n"
                f"Role / Context: {role}\n"
                f"Posting Excerpt: {summary[:400]}\n"
            )
            ai_text, prov_label, tok = await ai_router.generate_with_fallback(
                prompt=user_prompt, system_prompt=sys_prompt, role_tier="writer", temperature=0.3
            )
            if ai_text:
                provider_used = prov_label
                tokens_used = tok
                try:
                    cleaned = ai_text.strip()
                    if cleaned.startswith("```"):
                        cleaned = re.sub(r"^```(?:json)?|```$", "", cleaned, flags=re.MULTILINE).strip()
                    parsed = json.loads(cleaned)
                    subject = parsed.get("subject") or subject
                    body = parsed.get("body") or body
                    rationale = parsed.get("fit_rationale") or rationale
                except Exception:
                    # If model returned plain text instead of JSON, keep subject and use body if reasonable
                    if len(ai_text) > 60:
                        body = ai_text.strip()

        draft_id = f"draft-{uuid.uuid4().hex[:10]}"
        now = datetime.now(timezone.utc).isoformat()
        return {
            "id": draft_id,
            "source": opp["source"],
            "company_name": company,
            "role_title": role,
            "job_url": opp.get("job_url", ""),
            "contact_email": opp.get("contact_email", ""),
            "contact_name": contact,
            "tags": opp.get("tags", []),
            "scraped_summary": summary,
            "fit_score": opp.get("fit_score", 60),
            "fit_rationale": rationale,
            "subject": subject,
            "body": body,
            "provider_used": provider_used,
            "tokens_used": tokens_used,
            "status": "pending_review",
            "created_at": now,
        }

    async def run_discovery_pipeline(
        self,
        sources: List[str],
        keywords: List[str],
        custom_urls: Optional[List[str]] = None,
        max_results: int = 12,
        use_ai_drafting: bool = True,
    ) -> Dict[str, Any]:
        tasks = []
        per_source = max(4, max_results // max(1, len(sources)))
        if "remotive" in sources:
            tasks.append(self._scrape_remotive(keywords, limit=per_source))
        if "remoteok" in sources:
            tasks.append(self._scrape_remoteok(keywords, limit=per_source))
        if "hn_hiring" in sources:
            tasks.append(self._scrape_hn_hiring(keywords, limit=per_source))

        custom_tasks = [self._scrape_custom_url(u, keywords) for u in (custom_urls or []) if u.strip()]
        raw_batches = await asyncio.gather(*tasks, return_exceptions=True)
        custom_results = await asyncio.gather(*custom_tasks, return_exceptions=True)

        opportunities: List[Dict[str, Any]] = []
        for batch in raw_batches:
            if isinstance(batch, list):
                opportunities.extend(batch)
        for item in custom_results:
            if isinstance(item, dict):
                opportunities.append(item)

        # Deduplicate against existing drafts in SQLite
        with get_conn() as conn:
            existing_urls = {
                r["job_url"]
                for r in conn.execute("SELECT job_url FROM outreach_drafts WHERE job_url != ''").fetchall()
            }

        fresh = [op for op in opportunities if not op.get("job_url") or op["job_url"] not in existing_urls]
        # Prioritize opportunities that have a direct contact email and higher fit_score
        fresh.sort(key=lambda x: (1 if x.get("contact_email") else 0, x.get("fit_score", 0)), reverse=True)
        selected = fresh[:max_results]

        settings_map = get_all_settings()
        sem = asyncio.Semaphore(4)

        async def _bounded_draft(op: Dict[str, Any]) -> Dict[str, Any]:
            async with sem:
                return await self._draft_outreach_for_opportunity(op, settings_map, use_ai=use_ai_drafting)

        drafts = await asyncio.gather(*[_bounded_draft(op) for op in selected])

        with get_conn() as conn:
            for d in drafts:
                conn.execute(
                    """
                    INSERT INTO outreach_drafts (
                        id, source, company_name, role_title, job_url, contact_email, contact_name,
                        tags, scraped_summary, fit_score, fit_rationale, subject, body,
                        provider_used, tokens_used, status, created_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        d["id"],
                        d["source"],
                        d["company_name"],
                        d["role_title"],
                        d["job_url"],
                        d["contact_email"],
                        d["contact_name"],
                        json.dumps(d["tags"]),
                        d["scraped_summary"],
                        d["fit_score"],
                        d["fit_rationale"],
                        d["subject"],
                        d["body"],
                        d["provider_used"],
                        d["tokens_used"],
                        d["status"],
                        d["created_at"],
                    ),
                )

        return {
            "scraped_total": len(opportunities),
            "new_drafts_created": len(drafts),
            "with_direct_email": sum(1 for d in drafts if d["contact_email"]),
            "tokens_used": sum(d["tokens_used"] for d in drafts),
            "drafts": drafts,
        }


job_scraper = JobAndFounderScraper()
