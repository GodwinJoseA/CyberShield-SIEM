from app.services.alerts_service import get_alerts_data
from app.services.agents_service import get_agents_data


def get_dashboard_data():
    alerts = get_alerts_data(200)
    agents = get_agents_data()

    dashboard = {
        "total_alerts": len(alerts),
        "critical_alerts": 0,
        "high_alerts": 0,
        "medium_alerts": 0,
        "low_alerts": 0,
        "agents": len(agents),
        "active_agents": 0,

        # Hourly alerts (24 hours)
        "timeline": [0] * 24,

        # Severity distribution
        "severity_chart": {
            "Low": 0,
            "Medium": 0,
            "High": 0,
            "Critical": 0
        },

        # Agent activity
        "agent_chart": {}
    }

    for agent in agents:
        if agent["status"].lower() == "active":
            dashboard["active_agents"] += 1

    for alert in alerts:

        severity = int(alert.get("severity", 0))

        if severity <= 4:
            dashboard["low_alerts"] += 1
            dashboard["severity_chart"]["Low"] += 1

        elif severity <= 8:
            dashboard["medium_alerts"] += 1
            dashboard["severity_chart"]["Medium"] += 1

        elif severity <= 11:
            dashboard["high_alerts"] += 1
            dashboard["severity_chart"]["High"] += 1

        else:
            dashboard["critical_alerts"] += 1
            dashboard["severity_chart"]["Critical"] += 1

        timestamp = alert.get("timestamp")

        if timestamp:
            try:
                hour = int(timestamp[11:13])
                dashboard["timeline"][hour] += 1
            except:
                pass

        agent = alert.get("agent", "Unknown")
        dashboard["agent_chart"][agent] = dashboard["agent_chart"].get(agent, 0) + 1

    return dashboard