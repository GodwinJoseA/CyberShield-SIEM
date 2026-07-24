import os
import requests
from dotenv import load_dotenv

load_dotenv()

API_KEY = os.getenv("VIRUSTOTAL_API_KEY")


def get_ip_reputation(ip: str):
    url = f"https://www.virustotal.com/api/v3/ip_addresses/{ip}"

    headers = {
        "x-apikey": API_KEY.strip()
    }

    response = requests.get(
        url,
        headers=headers,
        timeout=30
    )

    if response.status_code != 200:
        return {
            "error": response.text
        }

    data = response.json()["data"]["attributes"]

    stats = data.get("last_analysis_stats", {})

    return {
        "ip": ip,
        "country": data.get("country"),
        "asn": data.get("asn"),
        "network": data.get("network"),
        "reputation": data.get("reputation"),
        "malicious": stats.get("malicious"),
        "suspicious": stats.get("suspicious"),
        "harmless": stats.get("harmless"),
        "undetected": stats.get("undetected")
    }