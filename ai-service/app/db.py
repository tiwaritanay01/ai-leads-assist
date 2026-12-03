import os
import sqlite3
from contextlib import contextmanager
from datetime import date, datetime, timezone
from pathlib import Path
from typing import Dict

DATA_DIR = Path(os.getenv("HUB_DATA_DIR", str(Path(__file__).resolve().parent.parent / "data")))
DATA_DIR.mkdir(parents=True, exist_ok=True)
DB_PATH = DATA_DIR / "agent_hub.db"


@contextmanager
def get_conn():
    conn = sqlite3.connect(str(DB_PATH), timeout=10.0, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL;")
    conn.execute("PRAGMA synchronous=NORMAL;")
    conn.execute("PRAGMA busy_timeout=5000;")
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def _column_exists(cur: sqlite3.Cursor, table: str, column: str) -> bool:
    cols = [row["name"] for row in cur.execute(f"PRAGMA table_info({table})").fetchall()]
    return column in cols


def _apply_migrations(cur: sqlite3.Cursor) -> None:
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS schema_migrations (
            version INTEGER PRIMARY KEY,
            description TEXT NOT NULL,
            applied_at TEXT NOT NULL
        )
        """
    )
    applied = {
        row["version"] for row in cur.execute("SELECT version FROM schema_migrations").fetchall()
    }
    now = datetime.now(timezone.utc).isoformat()

    if 1 not in applied:
        cur.execute("CREATE INDEX IF NOT EXISTS idx_outreach_drafts_status ON outreach_drafts(status)")
        cur.execute("CREATE INDEX IF NOT EXISTS idx_outreach_drafts_job_url ON outreach_drafts(job_url)")
        cur.execute("CREATE INDEX IF NOT EXISTS idx_outreach_drafts_contact_email ON outreach_drafts(contact_email)")
        cur.execute("CREATE INDEX IF NOT EXISTS idx_ai_providers_enabled_priority ON ai_providers(enabled, priority)")
        cur.execute(
            "INSERT INTO schema_migrations (version, description, applied_at) VALUES (?, ?, ?)",
            (1, "Add indexes for outreach_drafts and ai_providers", now),
        )

    if 2 not in applied:
        if not _column_exists(cur, "outreach_drafts", "sending_started_at"):
            cur.execute("ALTER TABLE outreach_drafts ADD COLUMN sending_started_at TEXT DEFAULT NULL")
        cur.execute(
            "INSERT INTO schema_migrations (version, description, applied_at) VALUES (?, ?, ?)",
            (2, "Add sending_started_at column for idempotent SMTP sending", now),
        )


def init_db() -> None:
    with get_conn() as conn:
        cur = conn.cursor()
        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS ai_providers (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                provider_type TEXT NOT NULL,
                api_key TEXT DEFAULT '',
                base_url TEXT NOT NULL,
                model TEXT NOT NULL,
                role_tier TEXT DEFAULT 'general',
                priority INTEGER DEFAULT 10,
                daily_token_limit INTEGER DEFAULT 100000,
                daily_request_limit INTEGER DEFAULT 200,
                tokens_used_today INTEGER DEFAULT 0,
                requests_today INTEGER DEFAULT 0,
                last_reset_date TEXT NOT NULL,
                cooldown_until TEXT DEFAULT NULL,
                last_error TEXT DEFAULT NULL,
                enabled INTEGER DEFAULT 1,
                created_at TEXT NOT NULL
            )
            """
        )
        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS outreach_drafts (
                id TEXT PRIMARY KEY,
                source TEXT NOT NULL,
                company_name TEXT NOT NULL,
                role_title TEXT DEFAULT '',
                job_url TEXT DEFAULT '',
                contact_email TEXT DEFAULT '',
                contact_name TEXT DEFAULT '',
                tags TEXT DEFAULT '[]',
                scraped_summary TEXT DEFAULT '',
                fit_score INTEGER DEFAULT 0,
                fit_rationale TEXT DEFAULT '',
                subject TEXT NOT NULL,
                body TEXT NOT NULL,
                provider_used TEXT DEFAULT 'deterministic',
                tokens_used INTEGER DEFAULT 0,
                status TEXT DEFAULT 'pending_review',
                error_message TEXT DEFAULT NULL,
                created_at TEXT NOT NULL,
                sent_at TEXT DEFAULT NULL
            )
            """
        )
        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS hub_settings (
                key TEXT PRIMARY KEY,
                value TEXT NOT NULL
            )
            """
        )

        _apply_migrations(cur)

        # Seed default settings if absent
        defaults = {
            "sender_name": "Tanay Tiwari",
            "sender_email": "",
            "gmail_app_password": "",
            "portfolio_url": "https://github.com/tiwaritanay01",
            "sender_bio": "Full-Stack Software Engineer (Next.js, React, Python, FastAPI, AI Automation)",
            "daily_send_limit": "10",
            "sends_today": "0",
            "sends_reset_date": date.today().isoformat(),
        }
        for k, v in defaults.items():
            cur.execute(
                "INSERT OR IGNORE INTO hub_settings (key, value) VALUES (?, ?)",
                (k, v),
            )


def get_all_settings() -> Dict[str, str]:
    with get_conn() as conn:
        rows = conn.execute("SELECT key, value FROM hub_settings").fetchall()
        data = {r["key"]: r["value"] for r in rows}
    today = date.today().isoformat()
    if data.get("sends_reset_date") != today:
        set_setting("sends_today", "0")
        set_setting("sends_reset_date", today)
        data["sends_today"] = "0"
        data["sends_reset_date"] = today
    return data


def set_setting(key: str, value: str) -> None:
    with get_conn() as conn:
        conn.execute(
            "INSERT INTO hub_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
            (key, str(value)),
        )


def reset_provider_daily_counters_if_needed() -> None:
    today = date.today().isoformat()
    with get_conn() as conn:
        conn.execute(
            """
            UPDATE ai_providers
            SET tokens_used_today = 0, requests_today = 0, last_reset_date = ?, cooldown_until = NULL
            WHERE last_reset_date != ?
            """,
            (today, today),
        )


init_db()
