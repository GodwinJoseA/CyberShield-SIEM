"""Live Wazuh Indexer alert queries and normalized CyberShield records."""
from datetime import datetime, timedelta, timezone
import logging

from app.core.config import WAZUH_ALERT_INDEX
from app.core.indexer_client import (
    indexer_client,
    IndexerConnectionError,
    IndexerTimeoutError,
    IndexerAuthError,
)
from app.db.database import get_case_by_id

logger = logging.getLogger("cybershield.alerts")

SEVERITY_BANDS = {
    "low": (0, 4),
    "medium": (5, 8),
    "high": (9, 11),
    "critical": (12, 16),
}


def _agent_filter(agent_str: str) -> dict:
    val = agent_str.strip()
    return {
        "bool": {
            "should": [
                {"term": {"agent.name.keyword": val}},
                {"term": {"agent.name": val}},
                {"match": {"agent.name": val}},
                {"wildcard": {"agent.name.keyword": f"*{val}*"}},
                {"term": {"agent.id": val}},
                {"term": {"agent.id.keyword": val}},
            ],
            "minimum_should_match": 1,
        }
    }


def _event_id_filter(event_id_str: str) -> dict:
    val = str(event_id_str).strip()
    should_clause = [
        {"term": {"data.win.system.eventID": val}},
        {"term": {"data.win.system.eventID.keyword": val}},
        {"match_phrase": {"data.win.system.eventID": val}},
        {"term": {"data.event_id": val}},
    ]
    try:
        val_int = int(val)
        should_clause.append({"term": {"data.win.system.eventID": val_int}})
    except ValueError:
        pass

    return {"bool": {"should": should_clause, "minimum_should_match": 1}}


def _channel_filter(channel_str: str) -> dict:
    val = channel_str.strip()
    return {
        "bool": {
            "should": [
                {"term": {"data.win.system.channel": val}},
                {"term": {"data.win.system.channel.keyword": val}},
                {"match_phrase": {"data.win.system.channel": val}},
            ],
            "minimum_should_match": 1,
        }
    }


def _normalise_alert(hit: dict) -> dict:
    source = hit.get("_source", {}) or {}
    doc_id = str(hit.get("_id") or source.get("id") or "")
    agent = source.get("agent", {}) or {}
    rule = source.get("rule", {}) or {}
    manager = source.get("manager", {}) or {}
    decoder = source.get("decoder", {}) or {}
    data = source.get("data", {}) or {}
    win = data.get("win", {}) or {}
    win_system = win.get("system", {}) or {}
    win_event = win.get("eventdata", {}) or {}

    agent_id = str(agent.get("id") or "")
    agent_name = str(agent.get("name") or "Unknown")
    agent_ip = str(agent.get("ip") or "")
    rule_level = int(rule.get("level") or 0)
    rule_id = str(rule.get("id") or "")
    rule_desc = str(rule.get("description") or source.get("full_log") or "Security telemetry event")

    event_id = str(win_system.get("eventID") or data.get("event_id") or "")
    event_channel = str(win_system.get("channel") or data.get("channel") or "")
    provider = str(win_system.get("providerName") or decoder.get("name") or "Wazuh")
    username = str(win_event.get("targetUserName") or data.get("srcuser") or source.get("dstuser") or "")

    src_ip = str(source.get("srcip") or win_event.get("ipAddress") or "")
    dst_ip = str(source.get("dstip") or "")

    return {
        "id": doc_id,
        "timestamp": source.get("@timestamp") or source.get("timestamp") or datetime.now(timezone.utc).isoformat(),
        "agent": {
            "id": agent_id,
            "name": agent_name,
            "ip": agent_ip,
        },
        "agent_id": agent_id,
        "agent_name": agent_name,
        "agent_ip": agent_ip,
        "severity": rule_level,
        "rule": {
            "id": rule_id,
            "level": rule_level,
            "description": rule_desc,
            "groups": rule.get("groups", []) or [],
        },
        "rule_id": rule_id,
        "rule_level": rule_level,
        "description": rule_desc,
        "rule_description": rule_desc,
        "groups": rule.get("groups", []) or [],
        "mitre": rule.get("mitre", {}) or {},
        "manager": {
            "name": manager.get("name", ""),
        },
        "decoder": {
            "name": decoder.get("name", ""),
        },
        "data": data,
        "event_id": event_id,
        "event_channel": event_channel,
        "provider": provider,
        "username": username,
        "source_ip": src_ip if src_ip != "-" else "",
        "destination_ip": dst_ip if dst_ip != "-" else "",
        "full_log": source.get("full_log", ""),
        "raw_event": source,
        "raw_log": source,
    }


def get_alerts_page(
    limit: int = 100,
    offset: int = 0,
    agent_name: str | None = None,
    agent_id: str | None = None,
    event_id: str | None = None,
    channel: str | None = None,
    severity: str | None = None,
    rule_level: int | None = None,
    search: str | None = None,
    from_time: str | None = None,
    to_time: str | None = None,
) -> dict:
    """Query live alerts with bounded OpenSearch filters and standardized envelope."""
    limit = min(max(int(limit), 1), 500)
    offset = max(int(offset), 0)
    filters = []

    if from_time or to_time:
        bounds = {}
        if from_time:
            bounds["gte"] = from_time
        if to_time:
            bounds["lte"] = to_time
        filters.append({"range": {"@timestamp": bounds}})

    if agent_name:
        filters.append(_agent_filter(agent_name))
    if agent_id:
        filters.append(_agent_filter(agent_id))
    if event_id:
        filters.append(_event_id_filter(event_id))
    if channel:
        filters.append(_channel_filter(channel))

    if severity and severity.lower() in SEVERITY_BANDS:
        min_lvl, max_lvl = SEVERITY_BANDS[severity.lower()]
        filters.append({"range": {"rule.level": {"gte": min_lvl, "lte": max_lvl}}})
    elif rule_level is not None:
        filters.append({"term": {"rule.level": int(rule_level)}})

    if search and search.strip():
        filters.append({
            "simple_query_string": {
                "query": search.strip(),
                "fields": ["agent.name^3", "rule.description^3", "full_log", "data.*", "srcip", "dstip"],
                "default_operator": "and",
            }
        })

    query = {
        "from": offset,
        "size": limit,
        "track_total_hits": True,
        "sort": [{"@timestamp": {"order": "desc", "unmapped_type": "date"}}],
        "query": {"bool": {"filter": filters}} if filters else {"match_all": {}},
    }

    body = indexer_client.search(WAZUH_ALERT_INDEX, query, timeout=(5, 35))

    total = body.get("hits", {}).get("total", 0)
    if isinstance(total, dict):
        total = total.get("value", 0)

    alerts = [_normalise_alert(hit) for hit in body.get("hits", {}).get("hits", [])]
    has_more = (offset + len(alerts)) < total

    return {
        "items": alerts,
        "alerts": alerts,
        "total": total,
        "limit": limit,
        "offset": offset,
        "has_more": has_more,
    }


def get_alerts_data(limit: int = 50) -> list:
    try:
        res = get_alerts_page(limit=limit)
        return res["items"]
    except Exception as exc:
        logger.warning(f"Alerts fetch failed: {exc}")
        return []


def get_alert_by_id(alert_id: str) -> dict | None:
    doc = indexer_client.get_document(WAZUH_ALERT_INDEX, alert_id)
    if not doc:
        return None

    hit = doc if "_source" in doc else {"_id": alert_id, "_source": doc.get("found", {}) and doc.get("_source", {})}
    if not hit.get("_source"):
        return None

    alert = _normalise_alert(hit)
    case_data = get_case_by_id(alert["id"])

    return {
        **alert,
        "status": case_data.get("status", "Open"),
        "owner": case_data.get("owner", "Unassigned"),
        "priority": case_data.get("priority", "Medium"),
        "notes": case_data.get("notes", ""),
        "case_created_at": case_data.get("created_at"),
        "case_updated_at": case_data.get("updated_at"),
    }


def get_related_alerts(alert_id: str, limit: int = 5) -> list:
    main_alert = get_alert_by_id(alert_id)
    if not main_alert:
        return []

    agent_name = main_alert.get("agent_name")
    event_id = main_alert.get("event_id")
    filters = []

    if agent_name and agent_name != "Unknown":
        filters.append(_agent_filter(agent_name))

    if event_id:
        filters.append(_event_id_filter(event_id))

    if not filters:
        return []

    query = {
        "size": limit + 1,
        "sort": [{"@timestamp": {"order": "desc", "unmapped_type": "date"}}],
        "query": {"bool": {"filter": filters}},
    }

    try:
        body = indexer_client.search(WAZUH_ALERT_INDEX, query, timeout=(5, 15))
        hits = body.get("hits", {}).get("hits", [])
        related = []
        for hit in hits:
            norm = _normalise_alert(hit)
            if norm["id"] != alert_id:
                related.append(norm)
            if len(related) >= limit:
                break
        return related
    except Exception:
        return []
