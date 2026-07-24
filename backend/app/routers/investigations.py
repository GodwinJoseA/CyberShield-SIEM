from fastapi import APIRouter

router = APIRouter(prefix="/investigations", tags=["Investigations"])

# Temporary in-memory storage
investigations = {}

@router.post("/{alert_id}")
def save_investigation(alert_id: str, data: dict):
    investigations[alert_id] = data
    return {"message": "Saved successfully"}

@router.get("/{alert_id}")
def get_investigation(alert_id: str):
    return investigations.get(
        alert_id,
        {
            "status": "Open",
            "notes": ""
        },
    )