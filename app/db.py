"""SQLite storage: notices and reminders. No extra container."""
import json
import sqlite3
import uuid
from datetime import datetime, timezone

from . import config

DB_PATH = config.DATA_DIR / "kaaval.db"


def _conn() -> sqlite3.Connection:
    config.DATA_DIR.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init() -> None:
    with _conn() as c:
        c.executescript(
            """
            CREATE TABLE IF NOT EXISTS notices (
                id TEXT PRIMARY KEY,
                created_at TEXT NOT NULL,
                source TEXT NOT NULL,
                extraction TEXT NOT NULL,
                confirmed INTEGER DEFAULT 0,
                final TEXT
            );
            CREATE TABLE IF NOT EXISTS reminders (
                id TEXT PRIMARY KEY,
                notice_id TEXT NOT NULL,
                fire_at TEXT NOT NULL,
                label TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'scheduled',
                answer TEXT
            );
            """
        )


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def add_notice(source: str, extraction: dict) -> str:
    nid = uuid.uuid4().hex[:12]
    with _conn() as c:
        c.execute(
            "INSERT INTO notices (id, created_at, source, extraction) VALUES (?, ?, ?, ?)",
            (nid, now_iso(), source, json.dumps(extraction, ensure_ascii=False)),
        )
    return nid


def get_notice(nid: str) -> dict | None:
    with _conn() as c:
        row = c.execute("SELECT * FROM notices WHERE id = ?", (nid,)).fetchone()
    if not row:
        return None
    out = dict(row)
    out["extraction"] = json.loads(out["extraction"])
    out["final"] = json.loads(out["final"]) if out["final"] else None
    return out


def confirm_notice(nid: str, final: dict) -> None:
    with _conn() as c:
        c.execute(
            "UPDATE notices SET confirmed = 1, final = ? WHERE id = ?",
            (json.dumps(final, ensure_ascii=False), nid),
        )


def add_reminder(notice_id: str, fire_at: str, label: str) -> str:
    rid = uuid.uuid4().hex[:12]
    with _conn() as c:
        c.execute(
            "INSERT INTO reminders (id, notice_id, fire_at, label) VALUES (?, ?, ?, ?)",
            (rid, notice_id, fire_at, label),
        )
    return rid


def list_reminders(notice_id: str | None = None) -> list[dict]:
    with _conn() as c:
        if notice_id:
            rows = c.execute(
                "SELECT * FROM reminders WHERE notice_id = ? ORDER BY fire_at", (notice_id,)
            ).fetchall()
        else:
            rows = c.execute("SELECT * FROM reminders ORDER BY fire_at").fetchall()
    return [dict(r) for r in rows]


def set_reminder_status(rid: str, status: str, answer: str | None = None) -> None:
    with _conn() as c:
        c.execute("UPDATE reminders SET status = ?, answer = ? WHERE id = ?", (status, answer, rid))


def due_reminders(now: str) -> list[dict]:
    with _conn() as c:
        rows = c.execute(
            "SELECT * FROM reminders WHERE status = 'scheduled' AND fire_at <= ?", (now,)
        ).fetchall()
    return [dict(r) for r in rows]
