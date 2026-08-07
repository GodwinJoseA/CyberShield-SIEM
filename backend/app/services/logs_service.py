"""Log Explorer service querying OpenSearch archive or alert indices."""
from datetime import datetime, timedelta, timezone
import logging

from app.core.config import WAZUH_ARCHIVE_INDEX, WAZUH_ALERT_INDEX
from app.core.indexer_client import indexer_client
from app.services.alerts_service import _agent_filter, _event_id_filter, _channel_filter, SEVERITY_BANDS

logger = logging.getLogger("cybershield.logs")


def _normalise_log_event(hit: dict, source_index: str) -> dict:
    source = hit.get("_source", {}) or {}
    doc_id = str(hit.get("_id") or source.get("id") or "")
    agent = source.get("agent", {}) or {}
    rule = source.get("rule", {}) or {}
    decoder = source.get("decoder", {}) or {}
    data = source.get("data", {}) or {}
    win = data.get("win", {}) or {}
    win_system = win.get("system", {}) or {}

    agent_id = str(agent.get("id") or "")
    agent_name = str(agent.get("name") or "Unknown")

    event_id = str(win_system.get("eventID") or data.get("event_id") or "")
    channel = str(win_system.get("channel") or data.get("channel") or "")
    provider = str(win_system.get("providerName") or decoder.get("name") or "Wazuh")
    rule_level = int(rule.get("level") or 0)
    rule_id = str(rule.get("id") or "")
    rule_desc = str(rule.get("description") or "")

    message = str(
        win_system.get("message")
        or data.get("message")
        or source.get("full_log")
        or rule_desc
        or "Endpoint event"
    )

    return {
        "id": doc_id,
        "timestamp": source.get("@timestamp") or source.get("timestamp") or datetime.now(timezone.utc).isoformat(),
        "agent": agent_name,
        "agent_id": agent_id,
        "event_id": event_id,
        "channel": channel,
        "provider": provider,
        "level": rule_level,
        "rule_id": rule_id,
        "rule_description": rule_desc,
        "message": message,
        "full_log": source.get("full_log") or message,
        "source_index": source_index,
        "raw_event": source,
    }


def query_logs(
    limit: int = 100,
    offset: int = 0,
    agent: str | None = None,
    event_id: str | None = None,
    channel: str | None = None,
    severity: str | None = None,
    search: str | None = None,
    since: str | None = None,
    until: str | None = None,
) -> dict:
    limit = min(max(int(limit), 1), 500)
    offset = max(int(offset), 0)

    filters = []

    if since or until:
        bounds = {}
        if since:
            bounds["gte"] = since
        if until:
            bounds["lte"] = until
        filters.append({"range": {"@timestamp": bounds}})

    if agent and agent.strip():
        filters.append(_agent_filter(agent.strip()))
    if event_id and event_id.strip():
        filters.append(_event_id_filter(event_id.strip()))
    if channel and channel.strip():
        filters.append(_channel_filter(channel.strip()))

    if severity and severity.lower() in SEVERITY_BANDS:
        min_lvl, max_lvl = SEVERITY_BANDS[severity.lower()]
        filters.append({"range": {"rule.level": {"gte": min_lvl, "lte": max_lvl}}})

    if search and search.strip():
        filters.append({
            "simple_query_string": {
                "query": search.strip(),
                "fields": ["full_log", "agent.name", "data.win.system.message", "rule.description"],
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

    # First attempt querying archive index
    target_index = WAZUH_ARCHIVE_INDEX
    fallback_used = False
    warning = None

    try:
        body = indexer_client.search(target_index, query, timeout=(5, 35))
        total = body.get("hits", {}).get("total", 0)
        if isinstance(total, dict):
            total = total.get("value", 0)

        # If archive index has 0 hits, fallback to alert index where events exist
        if total == 0 and not filters:
            target_index = WAZUH_ALERT_INDEX
            fallback_used = True
            warning = "Wazuh archive index contains 0 logs. Showing live alert-index events instead."
            body = indexer_client.search(target_index, query, timeout=(5, 35))
            total = body.get("hits", {}).get("total", 0)
            if isinstance(total, dict):
                total = total.get("value", 0)
        elif total == 0 and filters:
            # Try searching alert index with the filters
            body_alert = indexer_client.search(WAZUH_ALERT_INDEX, query, timeout=(5, 35))
            total_alert = body_alert.get("hits", {}).get("total", 0)
            if isinstance(total_alert, dict):
                total_alert = total_alert.get("value", 0)

            if total_alert > 0:
                target_index = WAZUH_ALERT_INDEX
                fallback_used = True
                warning = "Showing matching events from live alert-index."
                body = body_alert
                total = total_alert

        hits = body.get("hits", {}).get("hits", [])
        items = [_normalise_log_event(hit, target_index) for hit in hits]

        return {
            "items": items,
            "logs": items,
            "total": total,
            "limit": limit,
            "offset": offset,
            "source_index": target_index,
            "archive_enabled": not fallback_used,
            "fallback_used": fallback_used,
            "warning": warning,
        }
    except Exception as exc:
        logger.error(f"Logs query failed: {exc}")
        # Fallback to alert index on exception
        try:
            body = indexer_client.search(WAZUH_ALERT_INDEX, query, timeout=(5, 35))
            total = body.get("hits", {}).get("total", 0)
            if isinstance(total, dict):
                total = total.get("value", 0)
            hits = body.get("hits", {}).get("hits", [])
            items = [_normalise_log_event(hit, WAZUH_ALERT_INDEX) for hit in hits]
            return {
                "items": items,
                "logs": items,
                "total": total,
                "limit": limit,
                "offset": offset,
                "source_index": WAZUH_ALERT_INDEX,
                "archive_enabled": False,
                "fallback_used": True,
                "warning": "Wazuh archive query error. Showing alert-index events.",
            }
        except Exception as inner_exc:
            return {
                "items": [],
                "logs": [],
                "total": 0,
                "limit": limit,
                "offset": offset,
                "source_index": WAZUH_ALERT_INDEX,
                "archive_enabled": False,
                "fallback_used": True,
                "warning": f"Query failed: {str(inner_exc)}",
            }
