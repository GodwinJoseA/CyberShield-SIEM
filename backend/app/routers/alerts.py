from fastapi import APIRouter, HTTPException, Query

from app.services.alerts_service import (
    IndexerConnectionError, get_alert_by_id, get_alerts_page, get_related_alerts,
)

router = APIRouter(prefix="/alerts", tags=["Alerts"])


@router.get("")
@router.get("/")
def get_alerts(
    limit: int = Query(default=100, ge=1, le=500),
    offset: int = Query(default=0, ge=0),
    agent_name: str | None = Query(default=None, max_length=255),
    agent_id: str | None = Query(default=None, max_length=64),
    event_id: str | None = Query(default=None, max_length=32),
    channel: str | None = Query(default=None, max_length=255),
    rule_level: int | None = Query(default=None, ge=0, le=16),
    search: str | None = Query(default=None, max_length=500),
    from_time: str | None = Query(default=None, max_length=64),
    to_time: str | None = Query(default=None, max_length=64),
):
    """Return real Wazuh alert documents in a paginated JSON envelope."""
    try:
        return get_alerts_page(
            limit=limit, offset=offset, agent_name=agent_name, agent_id=agent_id,
            event_id=event_id, channel=channel, rule_level=rule_level,
            search=search, from_time=from_time, to_time=to_time,
        )
    except IndexerConnectionError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc


@router.get("/{alert_id}/related")
def alert_related(alert_id: str, limit: int = Query(default=5, ge=1, le=20)):
    try:
        return get_related_alerts(alert_id, limit=limit)
    except Exception:
        return []


@router.get("/{alert_id}")
def alert_details(alert_id: str):
    try:
        alert = get_alert_by_id(alert_id)
    except IndexerConnectionError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    return alert
