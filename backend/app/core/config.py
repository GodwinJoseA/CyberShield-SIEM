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

CYBERSHIELD_JWT_SECRET = os.getenv("CYBERSHIELD_JWT_SECRET", "cybershield-production-jwt-secret-key-2026")
CYBERSHIELD_ADMIN_USERNAME = os.getenv("CYBERSHIELD_ADMIN_USERNAME", "admin")
CYBERSHIELD_ADMIN_PASSWORD = os.getenv("CYBERSHIELD_ADMIN_PASSWORD", "admin123")

if not os.getenv("CYBERSHIELD_JWT_SECRET"):
    logger.warning("CYBERSHIELD_JWT_SECRET is not set in environment. Using default fallback secret.")

if not os.getenv("CYBERSHIELD_ADMIN_PASSWORD"):
    logger.warning("CYBERSHIELD_ADMIN_PASSWORD is not set in environment. Using default admin credentials.")
