import os
import logging
from pathlib import Path
from dotenv import load_dotenv

logger = logging.getLogger("cybershield.config")

# Always load the backend-local environment file if present
env_path = Path(__file__).resolve().parents[2] / ".env"
load_dotenv(env_path)

# Wazuh REST API configuration (Primary and Legacy aliases)
WAZUH_API_URL = os.getenv("WAZUH_API_URL") or os.getenv("WAZUH_URL") or "https://192.168.1.38:55000"
WAZUH_API_USERNAME = os.getenv("WAZUH_API_USERNAME") or os.getenv("WAZUH_USERNAME") or ""
WAZUH_API_PASSWORD = os.getenv("WAZUH_API_PASSWORD") or os.getenv("WAZUH_PASSWORD") or ""

WAZUH_URL = WAZUH_API_URL
WAZUH_USERNAME = WAZUH_API_USERNAME
WAZUH_PASSWORD = WAZUH_API_PASSWORD

# Wazuh Indexer / OpenSearch configuration (Primary and Legacy aliases)
WAZUH_INDEXER_URL = os.getenv("WAZUH_INDEXER_URL") or os.getenv("INDEXER_URL") or "https://192.168.1.38:9200"
WAZUH_INDEXER_USERNAME = os.getenv("WAZUH_INDEXER_USERNAME") or os.getenv("INDEXER_USERNAME") or "admin"
WAZUH_INDEXER_PASSWORD = os.getenv("WAZUH_INDEXER_PASSWORD") or os.getenv("INDEXER_PASSWORD") or ""

INDEXER_URL = WAZUH_INDEXER_URL
INDEXER_USERNAME = WAZUH_INDEXER_USERNAME
INDEXER_PASSWORD = WAZUH_INDEXER_PASSWORD

# Index patterns
WAZUH_ALERT_INDEX = os.getenv("WAZUH_ALERT_INDEX", "wazuh-alerts-4.x-*")
WAZUH_ARCHIVE_INDEX = os.getenv("WAZUH_ARCHIVE_INDEX", "wazuh-archives-4.x-*")

# SSL & Security
VERIFY_SSL = os.getenv("VERIFY_SSL", "False").lower() == "true"
VIRUSTOTAL_API_KEY = os.getenv("VIRUSTOTAL_API_KEY", "")

# CyberShield authentication
# There are NO default credentials. The admin password must be set in backend/.env.
CYBERSHIELD_ADMIN_USERNAME = os.getenv("CYBERSHIELD_ADMIN_USERNAME") or "admin"
CYBERSHIELD_ADMIN_PASSWORD = os.getenv("CYBERSHIELD_ADMIN_PASSWORD") or ""

if len(CYBERSHIELD_ADMIN_PASSWORD) < 8:
    raise RuntimeError(
        "CYBERSHIELD_ADMIN_PASSWORD is missing or shorter than 8 characters. "
        "Add a strong password to backend/.env, for example:\n"
        "  CYBERSHIELD_ADMIN_PASSWORD=YourStrongPassword123!"
    )

# Secret used to sign login tokens (JWT).
# If it isn't set, a random secret is generated each time the server starts,
# so nobody can forge a token, but everyone has to log in again after a restart.
CYBERSHIELD_JWT_SECRET = os.getenv("CYBERSHIELD_JWT_SECRET") or ""
if len(CYBERSHIELD_JWT_SECRET) < 32:
    import secrets

    CYBERSHIELD_JWT_SECRET = secrets.token_urlsafe(48)
    logger.warning(
        "CYBERSHIELD_JWT_SECRET is not set (or too short) in backend/.env. "
        "Using a random secret for this run; users must log in again after a restart."
    )
