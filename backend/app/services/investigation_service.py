from app.db.database import get_case_by_id, upsert_case, list_cases
from app.services.alerts_service import get_alert_by_id, get_related_alerts, get_alerts_data


def get_investigation_case(alert_id: str) -> dict:
    case = get_case_by_id(alert_id)
    alert = get_alert_by_id(alert_id)
    return {
        "alert_id": alert_id,
        "status": case.get("status", "Open"),
        "owner": case.get("owner", "Unassigned"),
        "priority": case.get("priority", "Medium"),
        "notes": case.get("notes", ""),
        "created_at": case.get("created_at"),
        "updated_at": case.get("updated_at"),
        "alert": alert,
    }


def save_investigation_case(alert_id: str, status: str = "Open", owner: str = "Unassigned", priority: str = "Medium", notes: str = "") -> dict:
    return upsert_case(alert_id, status=status, owner=owner, priority=priority, notes=notes)


def get_all_cases() -> list[dict]:
    saved = list_cases()
    if saved:
        return saved

    # If no SQLite cases recorded yet, populate from recent live alerts
    recent = get_alerts_data(30)
    cases = []
    for a in recent:
        level = int(a.get("severity") or 0)
        prio = "Critical" if level >= 12 else "High" if level >= 9 else "Medium" if level >= 5 else "Low"
        cases.append({
            "alert_id": a.get("id"),
            "status": "Open",
            "owner": "Unassigned",
            "priority": prio,
            "notes": a.get("description") or "Live security event",
            "created_at": a.get("timestamp"),
            "updated_at": a.get("timestamp"),
        })
    return cases


def get_full_investigation_workspace(alert_id: str) -> dict | None:
    alert = get_alert_by_id(alert_id)
    if not alert:
        return None

    related = get_related_alerts(alert_id, limit=5)
    case = get_case_by_id(alert_id)

    return {
        "alert": alert,
        "case": case,
        "related_alerts": related,
    }
