import secrets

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
    # compare_digest takes the same time whether the guess is close or not (prevents timing attacks)
    user_ok = secrets.compare_digest(data.username.encode(), CYBERSHIELD_ADMIN_USERNAME.encode())
    pass_ok = secrets.compare_digest(data.password.encode(), CYBERSHIELD_ADMIN_PASSWORD.encode())
    if user_ok and pass_ok:
        token = create_access_token({"sub": data.username})
        return {
            "access_token": token,
            "token_type": "bearer",
            "username": data.username,
        }

    raise HTTPException(status_code=401, detail="Invalid username or password")