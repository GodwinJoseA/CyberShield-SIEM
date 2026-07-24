from fastapi import APIRouter, HTTPException

from app.services.dashboard_service import get_dashboard_data

router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"],
)


@router.get("/")
async def dashboard():
    """
    Dashboard summary for the CyberShield SIEM frontend.
    """

    try:
        return get_dashboard_data()

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Dashboard Service Error: {str(e)}",
        )