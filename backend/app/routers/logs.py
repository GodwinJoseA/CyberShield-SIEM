from fastapi import APIRouter, HTTPException, Query
from app.services.logs_service import query_logs
from app.core.indexer_client import IndexerConnectionError

router = APIRouter(prefix="/logs", tags=["Log Explorer"])


@router.get("")
@router.get("/")
def get_logs(
    limit: int = Query(default=100, ge=1, le=500),
    offset: int = Query(default=0, ge=0),
    agent: str | None = Query(default=None, max_length=255),
    event_id: str | None = Query(default=None, max_length=32),
    channel: str | None = Query(default=None, max_length=255),
    severity: str | None = Query(default=None, max_length=20),
    search: str | None = Query(default=None, max_length=500),
    since: str | None = Query(default=None, max_length=64),
    until: str | None = Query(default=None, max_length=64),
):
    """Search archived or alert telemetry events with OpenSearch fallback detection."""
    try:
        return query_logs(
            limit=limit,
            offset=offset,
            agent=agent,
            event_id=event_id,
            channel=channel,
            severity=severity,
            search=search,
            since=since,
            until=until,
        )
    except IndexerConnectionError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Log Explorer error: {exc}") from exc
