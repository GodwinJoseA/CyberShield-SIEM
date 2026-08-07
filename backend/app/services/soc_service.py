from collections import Counter
from datetime import datetime, timezone
import time

from app.services.alerts_service import get_alerts_data
from app.services.agents_service import get_agents_data, get_agents_connection_status

# Server-side cache for shared SOC metrics (12-second TTL)
_CACHE = {}
_CACHE_TTL = 12.0

MITRE_COLUMNS = [
    ("Initial Access", "TA0001"),
    ("Execution", "TA0002"),
    ("Persistence", "TA0003"),
    ("Privilege Escalation", "TA0004"),
    ("Defense Evasion", "TA0005"),
    ("Credential Access", "TA0006"),
    ("Discovery", "TA0007"),
    ("Lateral Movement", "TA0008"),
    ("Collection", "TA0009"),
    ("Command & Control", "TA0011"),
]


def severity_band(level: int) -> str:
    lvl = int(level or 0)
    if lvl >= 12:
        return "Critical"
    if lvl >= 9:
        return "High"
    if lvl >= 5:
        return "Medium"
    return "Low"


def get_cached_soc_overview() -> dict:
    now_ts = time.time()
    if "overview" in _CACHE and (now_ts - _CACHE["overview"]["time"]) < _CACHE_TTL:
        return _CACHE["overview"]["data"]

    alerts = get_alerts_data(200)
    agents_resp = get_agents_data()
    agents = agents_resp.get("items", [])

    bands = Counter(severity_band(a.get("severity")) for a in alerts)
    active_count = agents_resp.get("active", 0)
    total_agents = agents_resp.get("total", len(agents))

    # CyberShield heuristic security score (0-100)
    exposure = min(100, bands["Critical"] * 12 + bands["High"] * 5 + max(0, total_agents - active_count) * 4)
    security_score = max(0, 100 - exposure)

    data = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "metrics": {
            "alerts": len(alerts),
            "critical": bands["Critical"],
            "high": bands["High"],
            "medium": bands["Medium"],
            "low": bands["Low"],
            "active_agents": active_count,
            "agents": total_agents,
            "security_score": security_score,
        },
        "severity": [
            {"name": name, "value": bands[name]}
            for name in ("Low", "Medium", "High", "Critical")
        ],
        "recent_alerts": alerts[:8],
        "score_factors": [
            {
                "label": "Endpoint coverage",
                "value": round((active_count / total_agents * 100) if total_agents else 100),
                "state": "healthy" if active_count == total_agents else "attention",
            },
            {
                "label": "Critical exposure",
                "value": max(0, 100 - bands["Critical"] * 20),
                "state": "healthy" if not bands["Critical"] else "risk",
            },
            {
                "label": "Detection hygiene",
                "value": max(35, 92 - bands["High"] * 4),
                "state": "healthy",
            },
        ],
    }

    _CACHE["overview"] = {"time": now_ts, "data": data}
    return data


def get_cached_mitre_matrix() -> dict:
    alerts = get_alerts_data(200)
    counts = Counter()
    techniques_map = {}

    for alert in alerts:
        mitre = alert.get("mitre") or {}
        tactics = mitre.get("tactic") or []
        tech_names = mitre.get("technique") or []
        tech_ids = mitre.get("id") or []

        if isinstance(tactics, str):
            tactics = [tactics]
        if isinstance(tech_names, str):
            tech_names = [tech_names]
        if isinstance(tech_ids, str):
            tech_ids = [tech_ids]

        for tac in tactics:
            counts[tac] += 1
            if tac not in techniques_map:
                techniques_map[tac] = Counter()
            for idx, tid in enumerate(tech_ids):
                tname = tech_names[idx] if idx < len(tech_names) else "Technique"
                techniques_map[tac][(tid, tname)] += 1

    tactics_out = []
    for name, ident in MITRE_COLUMNS:
        mapped_techs = [
            {"id": tid, "name": tname, "count": cnt}
            for (tid, tname), cnt in techniques_map.get(name, {}).items()
        ]
        tactics_out.append({
            "name": name,
            "id": ident,
            "detections": counts[name],
            "techniques": mapped_techs,
        })

    return {"tactics": tactics_out}


def get_cached_timeline() -> dict:
    alerts = get_alerts_data(100)
    events = []
    for alert in alerts[:40]:
        events.append({
            "id": alert.get("id"),
            "time": alert.get("timestamp"),
            "title": alert.get("description") or "Security event",
            "agent": alert.get("agent_name") or "Unknown",
            "severity": severity_band(alert.get("severity")),
            "source_ip": alert.get("source_ip"),
        })
    return {"events": events}


def get_cached_threat_intel() -> dict:
    alerts = get_alerts_data(200)
    indicators = Counter()
    for alert in alerts:
        src = alert.get("source_ip")
        dst = alert.get("destination_ip")
        if src and src not in ("-", "127.0.0.1", "0.0.0.0"):
            indicators[(src, "Observed IP")] += 1
        if dst and dst not in ("-", "127.0.0.1", "0.0.0.0"):
            indicators[(dst, "Observed IP")] += 1

    items = [
        {
            "value": value,
            "type": kind,
            "sightings": count,
            "confidence": "High" if count > 2 else "Medium",
            "verdict": "Investigate" if count > 3 else "Monitored",
        }
        for (value, kind), count in indicators.most_common(25)
    ]

    return {
        "feeds": [
            {"name": "Wazuh correlated indicators", "status": "Active", "updated": "Live"},
            {"name": "VirusTotal enrichment", "status": "Ready", "updated": "On demand"},
        ],
        "indicators": items,
    }


def get_cached_agent_health() -> dict:
    agents_resp = get_agents_data()
    agents = agents_resp.get("items", [])
    conn_status = agents_resp.get("connection", {})

    active_cnt = agents_resp.get("active", 0)
    total_cnt = agents_resp.get("total", len(agents))

    return {
        "summary": {
            "total": total_cnt,
            "active": active_cnt,
            "inactive": total_cnt - active_cnt,
        },
        "api_status": conn_status,
        "agents": agents,
    }


def get_executive_report(days: int = 7) -> dict:
    alerts = get_alerts_data(250)
    agents_resp = get_agents_data()
    bands = Counter(severity_band(a.get("severity")) for a in alerts)

    top_rules = Counter(a.get("description") or "Unclassified" for a in alerts).most_common(5)

    return {
        "period_days": days,
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "headline": {
            "alerts": len(alerts),
            "critical": bands["Critical"],
            "coverage": f"{agents_resp.get('active', 0)}/{agents_resp.get('total', 0)}",
        },
        "findings": [
            "Prioritize all critical alerts currently in an open state.",
            "Review endpoint coverage for any inactive or disconnected agents.",
            "Validate external IP indicators before initiating network containment.",
        ],
        "top_rules": top_rules,
    }
