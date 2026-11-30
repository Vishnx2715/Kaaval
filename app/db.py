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
            CREATE TABLE IF NOT EXISTS settings (
                key TEXT PRIMARY KEY,
                value TEXT NOT NULL
            );
            """
        )
        cols = {r["name"] for r in c.execute("PRAGMA table_info(notices)").fetchall()}
        if "completed" not in cols:
            c.execute("ALTER TABLE notices ADD COLUMN completed INTEGER DEFAULT 0")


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


def list_notices(limit: int = 30) -> list[dict]:
    with _conn() as c:
        rows = c.execute("SELECT id FROM notices ORDER BY created_at DESC LIMIT ?", (limit,)).fetchall()
    return [get_notice(r["id"]) for r in rows]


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


def set_notice_completed(nid: str, completed: bool) -> bool:
    with _conn() as c:
        cur = c.execute("UPDATE notices SET completed = ? WHERE id = ?", (1 if completed else 0, nid))
        return cur.rowcount > 0


def delete_notice(nid: str) -> bool:
    with _conn() as c:
        c.execute("DELETE FROM reminders WHERE notice_id = ?", (nid,))
        cur = c.execute("DELETE FROM notices WHERE id = ?", (nid,))
        return cur.rowcount > 0


def delete_notices_by_scope(scope: str) -> list[str]:
    """Delete 'samples', 'completed', or 'all' notices and return deleted IDs."""
    with _conn() as c:
        if scope == "samples":
            rows = c.execute("SELECT id FROM notices WHERE source LIKE 'sample:%'").fetchall()
        elif scope == "completed":
            rows = c.execute("SELECT id FROM notices WHERE completed = 1").fetchall()
        elif scope == "all":
            rows = c.execute("SELECT id FROM notices").fetchall()
        else:
            return []
        ids = [r["id"] for r in rows]
        for nid in ids:
            c.execute("DELETE FROM reminders WHERE notice_id = ?", (nid,))
            c.execute("DELETE FROM notices WHERE id = ?", (nid,))
    return ids


def delete_reminder(rid: str) -> bool:
    with _conn() as c:
        cur = c.execute("DELETE FROM reminders WHERE id = ?", (rid,))
        return cur.rowcount > 0


def delete_completed_reminders() -> int:
    with _conn() as c:
        cur = c.execute("DELETE FROM reminders WHERE status = 'answered'")
        return cur.rowcount


DEFAULT_PROFILE = {
    "name": "",
    "phone": "",
    "city": "",
    "lang": "ta",
    "notify_browser": True,
    "auto_speak": True,
    "registered": False,
    "elder": False,
}


def get_profile() -> dict:
    with _conn() as c:
        row = c.execute("SELECT value FROM settings WHERE key = 'profile'").fetchone()
    if not row:
        return dict(DEFAULT_PROFILE)
    try:
        saved = json.loads(row["value"])
        return {**DEFAULT_PROFILE, **saved}
    except Exception:
        return dict(DEFAULT_PROFILE)


def save_profile(data: dict) -> dict:
    merged = {**get_profile(), **{k: v for k, v in data.items() if k in DEFAULT_PROFILE}}
    with _conn() as c:
        c.execute(
            "INSERT INTO settings (key, value) VALUES ('profile', ?) "
            "ON CONFLICT(key) DO UPDATE SET value = excluded.value",
            (json.dumps(merged, ensure_ascii=False),),
        )
    return merged
