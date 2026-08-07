from pathlib import Path
from fastapi import APIRouter
from fastapi.responses import FileResponse

router = APIRouter(tags=["Home"])


@router.get("/")
def home():
    index = Path(__file__).resolve().parents[3] / "frontend" / "dist" / "index.html"
    if index.is_file():
        return FileResponse(index)
    return {
        "message": "Welcome to CyberShield SIEM"
    }


@router.get("/health")
def health():
    return {
        "status": "healthy",
        "application": "CyberShield SIEM",
        "version": "1.0.0"
    }
