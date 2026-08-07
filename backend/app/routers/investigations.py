from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.services.investigation_service import (
    get_investigation_case,
    save_investigation_case,
    get_all_cases,
    get_full_investigation_workspace,
)

router = APIRouter(prefix="/investigations", tags=["Investigations"])


class InvestigationPayload(BaseModel):
    status: str = Field(default="Open", max_length=40)
    owner: str = Field(default="Unassigned", max_length=100)
    priority: str = Field(default="Medium", max_length=20)
    notes: str = Field(default="", max_length=10000)


@router.get("")
@router.get("/")
def list_investigation_cases():
    """List all recorded investigation cases from SQLite."""
    return get_all_cases()


@router.get("/{alert_id}")
def get_case(alert_id: str):
    """Retrieve case notes and status for a given alert ID."""
    return get_investigation_case(alert_id)


@router.get("/{alert_id}/workspace")
def get_workspace(alert_id: str):
    """Retrieve full investigation workspace including alert metadata and related events."""
    workspace = get_full_investigation_workspace(alert_id)
    if not workspace:
        raise HTTPException(status_code=404, detail="Alert not found")
    return workspace


@router.put("/{alert_id}")
@router.post("/{alert_id}")
def save_case(alert_id: str, data: InvestigationPayload):
    """Save or update investigation status and notes into SQLite."""
    return save_investigation_case(
        alert_id=alert_id,
        status=data.status,
        owner=data.owner,
        priority=data.priority,
        notes=data.notes,
    )