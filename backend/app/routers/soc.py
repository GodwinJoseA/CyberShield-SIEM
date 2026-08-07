from fastapi import APIRouter, Query, HTTPException

from app.services.soc_service import (
    get_cached_soc_overview,
    get_cached_mitre_matrix,
    get_cached_timeline,
    get_cached_threat_intel,
    get_cached_agent_health,
    get_executive_report,
)
from app.services.investigation_service import get_investigation_case, save_investigation_case
from app.routers.investigations import InvestigationPayload

router = APIRouter(prefix="/soc", tags=["SOC Operations"])


@router.get("/overview")
def overview():
    return get_cached_soc_overview()


@router.get("/mitre")
def mitre_matrix():
    return get_cached_mitre_matrix()


@router.get("/timeline")
def timeline():
    return get_cached_timeline()


@router.get("/threat-intelligence")
def threat_intelligence():
    return get_cached_threat_intel()


@router.get("/agents/health")
def agent_health():
    return get_cached_agent_health()


@router.get("/cases/{alert_id}")
def get_case_alias(alert_id: str):
    return get_investigation_case(alert_id)


@router.put("/cases/{alert_id}")
def save_case_alias(alert_id: str, data: InvestigationPayload):
    return save_investigation_case(
        alert_id=alert_id,
        status=data.status,
        owner=data.owner,
        priority=data.priority,
        notes=data.notes,
    )


@router.get("/reports/executive")
def executive_report(days: int = Query(default=7, ge=1, le=90)):
    return get_executive_report(days=days)


@router.get("/rbac/roles")
def roles():
    return {
        "roles": [
            {"name": "SOC Analyst", "permissions": ["alerts:read", "cases:write", "intel:read"]},
            {"name": "SOC Manager", "permissions": ["alerts:*", "cases:*", "reports:read"]},
            {"name": "Platform Administrator", "permissions": ["*"]},
        ]
    }
