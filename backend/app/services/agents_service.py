import requests

from app.core.config import WAZUH_URL, VERIFY_SSL
from app.core.wazuh_client import get_token


def get_agents_data():
    token = get_token()

    headers = {
        "Authorization": f"Bearer {token}"
    }

    try:
        response = requests.get(
            f"{WAZUH_URL}/agents",
            headers=headers,
            verify=VERIFY_SSL,
            timeout=30,
        )

        response.raise_for_status()

        data = response.json()

        agents = []

        for item in data.get("data", {}).get("affected_items", []):

            # Skip the Wazuh Manager (Agent ID 000)
            if item.get("id") == "000":
                continue

            agents.append({
                "id": item.get("id"),
                "name": item.get("name"),
                "ip": item.get("ip"),
                "os": item.get("os", {}).get("name", "Unknown"),
                "version": item.get("version", "Unknown"),
                "status": item.get("status", "Unknown"),
                "group": ",".join(item.get("group", []))
                if isinstance(item.get("group"), list)
                else item.get("group", ""),
                "manager": item.get("manager", ""),
                "last_keepalive": item.get("lastKeepAlive"),
                "date_add": item.get("dateAdd"),
            })

        return agents

    except Exception as e:
        print(f"Agents Service Error: {e}")
        return []