import asyncio
import json
import smtplib
from datetime import date, datetime, timedelta, timezone
from email.message import EmailMessage
from typing import Any, Dict, List, Optional, Tuple
from ..db import get_all_settings, get_conn, set_setting


def _row_to_draft(row: Any) -> Dict[str, Any]:
    d = dict(row)
    try:
        d["tags"] = json.loads(d.get("tags") or "[]")
    except Exception:
        d["tags"] = []
    return d


class OutreachQueueService:
    """Manages the Draft & Review Queue and sends approved cold emails via Gmail SMTP with atomic daily caps."""

    def list_drafts(self, status: Optional[str] = None) -> List[Dict[str, Any]]:
        with get_conn() as conn:
            if status and status != "all":
                rows = conn.execute(
                    "SELECT * FROM outreach_drafts WHERE status = ? ORDER BY created_at DESC",
                    (status,),
                ).fetchall()
            else:
                rows = conn.execute(
                    "SELECT * FROM outreach_drafts ORDER BY created_at DESC"
                ).fetchall()
        return [_row_to_draft(r) for r in rows]

    def update_draft(self, draft_id: str, updates: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        allowed = {"subject", "body", "contact_email", "contact_name", "status"}
        fields = {k: v for k, v in updates.items() if k in allowed and v is not None}
        if not fields:
            return self.get_draft(draft_id)

        set_clause = ", ".join(f"{k} = ?" for k in fields.keys())
        values = list(fields.values()) + [draft_id]
        with get_conn() as conn:
            conn.execute(f"UPDATE outreach_drafts SET {set_clause} WHERE id = ?", values)
        return self.get_draft(draft_id)

    def get_draft(self, draft_id: str) -> Optional[Dict[str, Any]]:
        with get_conn() as conn:
            row = conn.execute("SELECT * FROM outreach_drafts WHERE id = ?", (draft_id,)).fetchone()
        return _row_to_draft(row) if row else None

    def delete_draft(self, draft_id: str) -> bool:
        with get_conn() as conn:
            cur = conn.execute("DELETE FROM outreach_drafts WHERE id = ?", (draft_id,))
            return cur.rowcount > 0

    def get_mailer_config(self) -> Dict[str, Any]:
        s = get_all_settings()
        app_pw = s.get("gmail_app_password", "")
        return {
            "sender_name": s.get("sender_name", ""),
            "sender_email": s.get("sender_email", ""),
            "has_gmail_app_password": bool(app_pw),
            "portfolio_url": s.get("portfolio_url", ""),
            "sender_bio": s.get("sender_bio", ""),
            "daily_send_limit": int(s.get("daily_send_limit", "10")),
            "sends_today": int(s.get("sends_today", "0")),
        }

    def update_mailer_config(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        for key in ["sender_name", "sender_email", "portfolio_url", "sender_bio", "daily_send_limit"]:
            if key in payload and payload[key] is not None:
                set_setting(key, str(payload[key]))
        if payload.get("gmail_app_password"):
            set_setting("gmail_app_password", str(payload["gmail_app_password"]).replace(" ", ""))
        return self.get_mailer_config()

    def recover_stale_sending(self, timeout_minutes: int = 5) -> int:
        """Recovers drafts stuck in 'sending' state if a previous process crashed mid-SMTP."""
        cutoff = (datetime.now(timezone.utc) - timedelta(minutes=timeout_minutes)).isoformat()
        with get_conn() as conn:
            conn.execute("BEGIN IMMEDIATE")
            cur = conn.execute(
                """
                UPDATE outreach_drafts
                SET status = 'failed',
                    sending_started_at = NULL,
                    error_message = 'Recovered from interrupted sending state'
                WHERE status = 'sending' AND sending_started_at IS NOT NULL AND sending_started_at < ?
                """,
                (cutoff,),
            )
            return cur.rowcount

    def _reserve_send_slot(self, draft_id: str) -> Tuple[bool, Dict[str, Any]]:
        """
        Atomically validates daily limits, duplicate recipients, and draft status,
        transitioning the draft to 'sending' and incrementing sends_today inside BEGIN IMMEDIATE.
        No network I/O is performed inside this lock.
        """
        now_iso = datetime.now(timezone.utc).isoformat()
        today = date.today().isoformat()

        with get_conn() as conn:
            conn.execute("BEGIN IMMEDIATE")

            row = conn.execute("SELECT * FROM outreach_drafts WHERE id = ?", (draft_id,)).fetchone()
            if not row:
                return False, {"message": "Draft not found"}
            draft = _row_to_draft(row)

            if draft["status"] == "sent":
                return False, {"message": "Draft has already been sent"}
            if draft["status"] == "sending":
                return False, {"message": "Draft is currently being sent"}

            to_email = (draft.get("contact_email") or "").strip()
            if not to_email or "@" not in to_email:
                return False, {"message": "Missing valid recipient email address"}

            dup = conn.execute(
                "SELECT id FROM outreach_drafts WHERE lower(contact_email) = lower(?) AND status IN ('sent', 'sending') AND id != ?",
                (to_email, draft_id),
            ).fetchone()
            if dup:
                return False, {"message": f"Already sent or sending an email to {to_email}"}

            settings_rows = conn.execute("SELECT key, value FROM hub_settings").fetchall()
            s = {r["key"]: r["value"] for r in settings_rows}

            if s.get("sends_reset_date") != today:
                sends_today = 0
                conn.execute(
                    "INSERT INTO hub_settings (key, value) VALUES ('sends_reset_date', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
                    (today,),
                )
                conn.execute(
                    "INSERT INTO hub_settings (key, value) VALUES ('sends_today', '0') ON CONFLICT(key) DO UPDATE SET value = excluded.value"
                )
            else:
                sends_today = int(s.get("sends_today", "0"))

            daily_limit = int(s.get("daily_send_limit", "10"))
            if sends_today >= daily_limit:
                return False, {"message": f"Daily sending limit reached ({sends_today}/{daily_limit})"}

            sender_email = s.get("sender_email", "").strip()
            app_pw = s.get("gmail_app_password", "").strip()
            if not sender_email or not app_pw:
                return False, {
                    "message": "Gmail SMTP not configured. Add your Gmail address and 16-char App Password in Mailer Settings."
                }

            cur = conn.execute(
                """
                UPDATE outreach_drafts
                SET status = 'sending', sending_started_at = ?, error_message = NULL
                WHERE id = ? AND status NOT IN ('sent', 'sending')
                """,
                (now_iso, draft_id),
            )
            if cur.rowcount != 1:
                return False, {"message": "Draft state changed concurrently"}

            new_sends = sends_today + 1
            conn.execute(
                "INSERT INTO hub_settings (key, value) VALUES ('sends_today', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
                (str(new_sends),),
            )

            return True, {
                "draft": draft,
                "to_email": to_email,
                "sender_name": s.get("sender_name", ""),
                "sender_email": sender_email,
                "app_password": app_pw,
                "sends_today": new_sends,
            }

    def _finalize_send_success(self, draft_id: str) -> None:
        now = datetime.now(timezone.utc).isoformat()
        with get_conn() as conn:
            conn.execute(
                """
                UPDATE outreach_drafts
                SET status = 'sent', sent_at = ?, sending_started_at = NULL, error_message = NULL
                WHERE id = ?
                """,
                (now, draft_id),
            )

    def _rollback_send_failure(self, draft_id: str, error_msg: str) -> None:
        with get_conn() as conn:
            conn.execute("BEGIN IMMEDIATE")
            conn.execute(
                """
                UPDATE outreach_drafts
                SET status = 'failed', sending_started_at = NULL, error_message = ?
                WHERE id = ?
                """,
                (error_msg[:300], draft_id),
            )
            row = conn.execute("SELECT value FROM hub_settings WHERE key = 'sends_today'").fetchone()
            cur_sends = int(row["value"]) if row else 0
            if cur_sends > 0:
                conn.execute(
                    "UPDATE hub_settings SET value = ? WHERE key = 'sends_today'",
                    (str(cur_sends - 1),),
                )

    def _send_via_gmail_smtp(
        self, sender_name: str, sender_email: str, app_password: str, to_email: str, subject: str, body: str
    ) -> None:
        msg = EmailMessage()
        msg["Subject"] = subject
        msg["From"] = f"{sender_name} <{sender_email}>" if sender_name else sender_email
        msg["To"] = to_email
        msg.set_content(body)

        with smtplib.SMTP_SSL("smtp.gmail.com", 465, timeout=20) as smtp:
            smtp.login(sender_email, app_password)
            smtp.send_message(msg)

    async def send_draft_async(self, draft_id: str) -> Dict[str, Any]:
        reserved, ctx = self._reserve_send_slot(draft_id)
        if not reserved:
            return {"success": False, "message": ctx["message"]}

        draft = ctx["draft"]
        to_email = ctx["to_email"]
        try:
            await asyncio.to_thread(
                self._send_via_gmail_smtp,
                ctx["sender_name"],
                ctx["sender_email"],
                ctx["app_password"],
                to_email,
                draft["subject"],
                draft["body"],
            )
            self._finalize_send_success(draft_id)
            return {"success": True, "message": f"Email sent to {to_email}", "sends_today": ctx["sends_today"]}
        except Exception as e:
            self._rollback_send_failure(draft_id, f"SMTP Error: {str(e)}")
            return {"success": False, "message": f"SMTP Error: {str(e)}"}

    def send_draft(self, draft_id: str) -> Dict[str, Any]:
        reserved, ctx = self._reserve_send_slot(draft_id)
        if not reserved:
            return {"success": False, "message": ctx["message"]}

        draft = ctx["draft"]
        to_email = ctx["to_email"]
        try:
            self._send_via_gmail_smtp(
                ctx["sender_name"],
                ctx["sender_email"],
                ctx["app_password"],
                to_email,
                draft["subject"],
                draft["body"],
            )
            self._finalize_send_success(draft_id)
            return {"success": True, "message": f"Email sent to {to_email}", "sends_today": ctx["sends_today"]}
        except Exception as e:
            self._rollback_send_failure(draft_id, f"SMTP Error: {str(e)}")
            return {"success": False, "message": f"SMTP Error: {str(e)}"}

    async def batch_send_approved_async(self) -> Dict[str, Any]:
        approved = self.list_drafts(status="approved")
        sent_count = 0
        errors: List[Dict[str, str]] = []
        for d in approved:
            res = await self.send_draft_async(d["id"])
            if res["success"]:
                sent_count += 1
            else:
                errors.append({"id": d["id"], "company": d["company_name"], "error": res["message"]})
                if "Daily sending limit" in res["message"] or "not configured" in res["message"]:
                    break
        return {"sent_count": sent_count, "attempted": len(approved), "errors": errors}


outreach_queue = OutreachQueueService()
