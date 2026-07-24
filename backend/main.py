from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import (
    home,
    dashboard,
    alerts,
    agents,
    auth,
    virustotal,
    investigations,
)

from app.routers.websocket import router as websocket_router

app = FastAPI(
    title="CyberShield SIEM",
    version="1.0.0",
    description="Enterprise SIEM Dashboard powered by Wazuh",
)

# -----------------------------
# CORS
# -----------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -----------------------------
# Routers
# -----------------------------
app.include_router(home.router)
app.include_router(dashboard.router)
app.include_router(alerts.router)
app.include_router(agents.router)
app.include_router(auth.router)
app.include_router(virustotal.router)
app.include_router(investigations.router)

# -----------------------------
# WebSocket Router
# -----------------------------
app.include_router(websocket_router)

# -----------------------------
# Root Endpoint
# -----------------------------
@app.get("/")
def root():
    return {
        "message": "Welcome to CyberShield SIEM",
        "status": "Running"
    }


# -----------------------------
# Health Check
# -----------------------------
@app.get("/health")
def health():
    return {
        "status": "healthy",
        "application": "CyberShield SIEM",
        "version": "1.0.0"
    }