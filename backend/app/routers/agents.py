from fastapi import APIRouter, HTTPException

from app.services.agents_service import get_agents_data, get_agents_connection_status

router = APIRouter(prefix="/agents", tags=["Agents"])


@router.get("")
@router.get("/")
def get_agents():
    """Return all registered Wazuh agents with fallback to OpenSearch active agents."""
    try:
        return get_agents_data()
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Agents Service Error: {exc}") from exc


@router.get("/status")
def agents_status():
    """Return Wazuh REST API connection status."""
    return get_agents_connection_status()


@router.get("/{agent_id}")
def get_agent(agent_id: str):
    """Return single agent by ID."""
    data = get_agents_data()
    agents = data.get("items", [])
    for agent in agents:
        if str(agent.get("id")) == str(agent_id):
            return agent
    raise HTTPException(status_code=404, detail="Agent not found")
