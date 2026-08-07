"""CyberShield backend entrypoint. Re-exports app from app.main."""
from app.main import app

__all__ = ["app"]
