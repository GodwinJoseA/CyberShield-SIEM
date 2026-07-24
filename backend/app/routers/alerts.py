from fastapi import APIRouter, HTTPException

from app.services.alerts_service import (
    get_alerts_data,
    get_alert_by_id,
)

router = APIRouter(
    prefix="/alerts",
    tags=["Alerts"],
)


@router.get("/")
def get_alerts():
    return get_alerts_data()


@router.get("/{alert_id}")
def alert_details(alert_id: str):

    alert = get_alert_by_id(alert_id)

    if not alert:
        raise HTTPException(
            status_code=404,
            detail="Alert not found"
        )

    return alert