from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.core.config import CYBERSHIELD_ADMIN_USERNAME, CYBERSHIELD_ADMIN_PASSWORD
from app.core.security import create_access_token

router = APIRouter(prefix="/auth", tags=["Authentication"])


class LoginRequest(BaseModel):
    username: str
    password: str


@router.post("/login")
def login(data: LoginRequest):
    if data.username == CYBERSHIELD_ADMIN_USERNAME and data.password == CYBERSHIELD_ADMIN_PASSWORD:
        token = create_access_token({"sub": data.username})
        return {
            "access_token": token,
            "token_type": "bearer",
            "username": data.username,
        }

    raise HTTPException(status_code=401, detail="Invalid username or password")