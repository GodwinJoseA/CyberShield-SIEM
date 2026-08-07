import sqlite3
from pathlib import Path
from datetime import datetime, timezone

DB_DIR = Path(__file__).resolve().parents[3] / ".cybershield"
DB_DIR.mkdir(parents=True, exist_ok=True)
DB_PATH = DB_DIR / "cases.db"


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with get_db() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS cases (
                alert_id TEXT PRIMARY KEY,
                status TEXT NOT NULL DEFAULT 'Open',
                owner TEXT NOT NULL DEFAULT 'Unassigned',
                priority TEXT NOT NULL DEFAULT 'Medium',
                notes TEXT NOT NULL DEFAULT '',
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
        """)
        conn.commit()


# Initialize database schema on module import
init_db()


def get_case_by_id(alert_id: str) -> dict:
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM cases WHERE alert_id = ?", (alert_id,))
        row = cursor.fetchone()
        if row:
            return dict(row)
    now = datetime.now(timezone.utc).isoformat()
    return {
        "alert_id": alert_id,
        "status": "Open",
        "owner": "Unassigned",
        "priority": "Medium",
        "notes": "",
        "created_at": now,
        "updated_at": now,
    }


def upsert_case(alert_id: str, status: str = "Open", owner: str = "Unassigned", priority: str = "Medium", notes: str = "") -> dict:
    now = datetime.now(timezone.utc).isoformat()
    existing = get_case_by_id(alert_id)
    created_at = existing.get("created_at") or now

    with get_db() as conn:
        conn.execute("""
            INSERT INTO cases (alert_id, status, owner, priority, notes, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(alert_id) DO UPDATE SET
                status = excluded.status,
                owner = excluded.owner,
                priority = excluded.priority,
                notes = excluded.notes,
                updated_at = excluded.updated_at
        """, (alert_id, status, owner, priority, notes, created_at, now))
        conn.commit()

    return get_case_by_id(alert_id)


def list_cases() -> list[dict]:
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM cases ORDER BY updated_at DESC")
        return [dict(row) for row in cursor.fetchall()]
