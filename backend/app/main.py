"""CyberShield SIEM FastAPI application.

API routes are registered under `/api` before the static frontend fallback.
The SPA catch-all explicitly excludes `/api`, `/docs`, `/openapi.json`, and `/redoc`.
"""
from pathlib import Path
from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

from app.core.security import get_current_user
from app.routers import (
    alerts,
    agents,
    auth,
    dashboard,
    investigations,
    logs,
    soc,
    system,
    virustotal,
)

app = FastAPI(
    title="CyberShield SIEM",
    version="2.0.0",
    description="Enterprise SOC SIEM powered by Wazuh & OpenSearch",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:5173", "http://localhost:5173", "http://127.0.0.1:8000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Login route is public; every other API route requires a valid login token.
app.include_router(auth.router, prefix="/api")

for router in (
    alerts.router,
    agents.router,
    dashboard.router,
    investigations.router,
    logs.router,
    soc.router,
    system.router,
    virustotal.router,
):
    app.include_router(router, prefix="/api", dependencies=[Depends(get_current_user)])


@app.get("/health", tags=["Health"])
@app.get("/api/health", tags=["Health"])
def health():
    return {"status": "healthy", "application": "CyberShield SIEM", "version": "2.0.0"}


REPORTS_DIR = Path(__file__).resolve().parents[2] / "reports"
if REPORTS_DIR.is_dir():
    app.mount("/reports", StaticFiles(directory=REPORTS_DIR), name="reports")

FRONTEND_DIST = Path(__file__).resolve().parents[2] / "frontend" / "dist"

if FRONTEND_DIST.is_dir():
    assets_dir = FRONTEND_DIST / "assets"
    if assets_dir.is_dir():
        app.mount("/assets", StaticFiles(directory=assets_dir), name="frontend-assets")

    @app.get("/", include_in_schema=False)
    def frontend_root():
        index_file = FRONTEND_DIST / "index.html"
        if index_file.is_file():
            return FileResponse(index_file)
        return {"message": "CyberShield backend is running."}

    @app.get("/{full_path:path}", include_in_schema=False)
    def frontend_spa(full_path: str):
        if full_path.startswith(("api", "docs", "redoc", "openapi.json", "reports")):
            return JSONResponse(status_code=404, content={"detail": "API route not found"})

        requested_file = (FRONTEND_DIST / full_path).resolve()
        # Only serve files that are really inside frontend/dist (blocks ../ path tricks)
        if full_path and requested_file.is_relative_to(FRONTEND_DIST.resolve()) and requested_file.is_file():
            return FileResponse(requested_file)

        index_file = FRONTEND_DIST / "index.html"
        if index_file.is_file():
            return FileResponse(index_file)

        return JSONResponse(status_code=404, content={"detail": "Frontend assets not built."})
