from fastapi import APIRouter, HTTPException

from app.services.agents_service import get_agents_data

router = APIRouter(
    prefix="/agents",
    tags=["Agents"],
)


@router.get("/")
async def get_agents():
    """
    Return all registered Wazuh agents.
    """

    try:
        agents = get_agents_data()

        return {
            "success": True,
            "count": len(agents),
            "agents": agents,
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Agents Service Error: {str(e)}",
        )


@router.get("/active")
async def get_active_agents():
    """
    Return only active agents.
    """

    try:
        agents = get_agents_data()

        active_agents = [
            agent
            for agent in agents
            if agent.get("status", "").lower() == "active"
        ]

        return {
            "success": True,
            "count": len(active_agents),
            "agents": active_agents,
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Active Agents Error: {str(e)}",
        )


@router.get("/{agent_id}")
async def get_agent(agent_id: str):
    """
    Return a single agent by ID.
    """

    try:
        agents = get_agents_data()

        for agent in agents:
            if str(agent.get("id")) == str(agent_id):
                return agent

        raise HTTPException(
            status_code=404,
            detail="Agent not found",
        )

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Agent Lookup Error: {str(e)}",
        )