import requests

from app.core.wazuh_client import get_token
from app.core.config import WAZUH_URL, VERIFY_SSL

token = get_token()

headers = {
    "Authorization": f"Bearer {token}"
}

response = requests.get(
    f"{WAZUH_URL}/security/events",
    headers=headers,
    verify=VERIFY_SSL,
    timeout=30,
)

print("Status Code:", response.status_code)
print(response.json())