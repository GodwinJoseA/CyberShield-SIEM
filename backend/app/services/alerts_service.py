import requests
from requests.auth import HTTPBasicAuth

INDEXER_URL = "https://192.168.1.200:9200"
INDEXER_USERNAME = "admin"
INDEXER_PASSWORD = "Jose.Godwin13"


def get_alerts_data(limit=50):
    query = {
        "size": limit,
        "sort": [
            {
                "@timestamp": {
                    "order": "desc"
                }
            }
        ]
    }

    try:
        response = requests.get(
            f"{INDEXER_URL}/wazuh-alerts-*/_search",
            auth=HTTPBasicAuth(INDEXER_USERNAME, INDEXER_PASSWORD),
            json=query,
            verify=False,
            timeout=30,
        )

        response.raise_for_status()

        data = response.json()

        alerts = []

        for index, hit in enumerate(data.get("hits", {}).get("hits", []), start=1):
            source = hit.get("_source", {})

            rule = source.get("rule", {})
            agent = source.get("agent", {})
            manager = source.get("manager", {})
            decoder = source.get("decoder", {})
            geoip = source.get("GeoLocation", {})

            alerts.append({
                "id": str(index),
                "timestamp": source.get("@timestamp", ""),
                "agent": agent.get("name", "Unknown"),
                "agent_id": agent.get("id", ""),
                "manager": manager.get("name", ""),
                "severity": rule.get("level", 0),
                "rule_id": rule.get("id", ""),
                "description": rule.get("description", ""),
                "groups": rule.get("groups", []),
                "mitre": rule.get("mitre", {}),
                "decoder": decoder.get("name", ""),
                "location": source.get("location", ""),
                "source_ip": source.get("srcip", ""),
                "destination_ip": source.get("dstip", ""),
                "username": source.get("data", {}).get("srcuser", ""),
                "geo_location": geoip,
                "full_log": source.get("full_log", ""),
            })

        return alerts

    except Exception as e:
        print(f"Alerts Service Error: {e}")
        return []


def get_alert_by_id(alert_id: str):
    alerts = get_alerts_data()

    for alert in alerts:
        if alert["id"] == str(alert_id):
            return {
                "id": alert["id"],
                "severity": alert["severity"],
                "agent": alert["agent"],
                "rule": alert["description"],
                "source_ip": alert["source_ip"],
                "destination_ip": alert["destination_ip"],
                "username": alert["username"],
                "timestamp": alert["timestamp"],
                "raw_log": alert,
                "mitre": alert["mitre"],
                "status": "Open",
                "notes": "",
            }

    return None