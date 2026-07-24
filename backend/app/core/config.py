import os
from dotenv import load_dotenv

load_dotenv()

WAZUH_URL = os.getenv("WAZUH_URL")
WAZUH_USERNAME = os.getenv("WAZUH_USERNAME")
WAZUH_PASSWORD = os.getenv("WAZUH_PASSWORD")
VERIFY_SSL = os.getenv("VERIFY_SSL", "False").lower() == "true"