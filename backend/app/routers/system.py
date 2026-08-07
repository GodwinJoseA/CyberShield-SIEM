from fastapi import APIRouter
from app.core.config import (
    WAZUH_API_URL,
    WAZUH_INDEXER_URL,
    WAZUH_ALERT_INDEX,
    WAZUH_ARCHIVE_INDEX,
    VIRUSTOTAL_API_KEY,
)
from app.core.indexer_client import indexer_client
from app.services.agents_service import get_agents_connection_status

router = APIRouter(prefix="/system", tags=["System Diagnostics"])


@router.get("/status")
def system_status():
    """Return independent diagnostic status for every CyberShield dependency."""
    indexer_ping = indexer_client.ping()
    alert_exists = indexer_client.check_index_exists(WAZUH_ALERT_INDEX)
    archive_exists = indexer_client.check_index_exists(WAZUH_ARCHIVE_INDEX)
    wazuh_api_status = get_agents_connection_status()

    return {
        "status": "healthy",
        "application": "CyberShield SIEM",
        "version": "2.0.0",
        "dependencies": {
            "backend": {"status": "ok", "service": "FastAPI"},
            "wazuh_api": {
                "status": "ok" if wazuh_api_status.get("connected") else "unavailable",
                "target": WAZUH_API_URL,
                "message": wazuh_api_status.get("message"),
            },
            "wazuh_indexer": {
                "status": indexer_ping.get("status"),
                "target": WAZUH_INDEXER_URL,
                "health": indexer_ping.get("health", "unknown"),
            },
            "alert_index": {
                "name": WAZUH_ALERT_INDEX,
                "exists": alert_exists,
            },
            "archive_index": {
                "name": WAZUH_ARCHIVE_INDEX,
                "exists": archive_exists,
            },
            "virustotal": {
                "configured": bool(VIRUSTOTAL_API_KEY and VIRUSTOTAL_API_KEY != ""),
            },
        },
    }
