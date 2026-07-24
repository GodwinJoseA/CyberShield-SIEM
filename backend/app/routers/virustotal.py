from fastapi import APIRouter

from app.services.virustotal_service import get_ip_reputation

router = APIRouter(
    prefix="/virustotal",
    tags=["Threat Intelligence"],
)


@router.get("/{ip}")
async def check_ip(ip: str):
    return get_ip_reputation(ip)