from fastapi import APIRouter

router = APIRouter(tags=["Home"])


@router.get("/")
def home():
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