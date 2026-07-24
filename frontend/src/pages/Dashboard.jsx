import { useEffect, useState } from "react";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import StatCard from "../components/StatCard";
import DashboardCharts from "../components/DashboardCharts";
import AlertsTable from "../components/AlertsTable";

import { getDashboardData } from "../services/dashboardService";
import { getAlerts } from "../services/alertsService";

export default function Dashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [lastRefresh, setLastRefresh] = useState("");

  const loadData = async () => {
    try {
      const dashboardData = await getDashboardData();
      const alertsData = await getAlerts();

      setDashboard(dashboardData);
      setAlerts(alertsData);
      setLastRefresh(new Date().toLocaleTimeString());
    } catch (error) {
      console.error("Dashboard Load Error:", error);
    }
  };

  useEffect(() => {
    loadData();

    const interval = setInterval(loadData, 30000);

    return () => clearInterval(interval);
  }, []);

  if (!dashboard) {
    return (
      <div className="loading-screen">
        Loading CyberShield SIEM...
      </div>
    );
  }

  const criticalPercentage =
    dashboard.total_alerts > 0
      ? Math.round(
          (dashboard.critical_alerts / dashboard.total_alerts) * 100
        )
      : 0;

  return (
    <div className="app-container">
      <Sidebar />

      <div className="main-content">
        <Header />

        <div className="dashboard-container">

          <div className="dashboard-header">
            <div>
              <h1>CyberShield Security Operations Center</h1>

              <p>
                Enterprise SIEM Dashboard powered by FastAPI & Wazuh
              </p>
            </div>

            <div
              style={{
                display: "flex",
                gap: "15px",
                alignItems: "center",
                flexWrap: "wrap",
              }}
            >
              <div className="status-badge">
                🟢 System Healthy
              </div>

              <div className="status-badge">
                Last Refresh : {lastRefresh}
              </div>
            </div>
          </div>

          <div className="stats-grid">

            <StatCard
              title="Total Alerts"
              value={dashboard.total_alerts}
              change="+12%"
            />

            <StatCard
              title="Critical Alerts"
              value={dashboard.critical_alerts}
              change="-8%"
            />

            <StatCard
              title="Registered Agents"
              value={dashboard.agents}
              change="+5%"
            />

            <StatCard
              title="Active Agents"
              value={dashboard.active_agents}
              change="+3%"
            />

          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "2fr 1fr",
              gap: "20px",
              marginTop: "25px",
              marginBottom: "25px",
            }}
          >

            <div className="dashboard-card">

              <h2>Threat Summary</h2>

              <DashboardCharts dashboard={dashboard} />

            </div>

            <div className="dashboard-card">

              <h2>SOC Health</h2>

              <div className="health-item">
                <strong>Critical Alert Ratio</strong>

                <div
                  style={{
                    marginTop: "10px",
                    fontSize: "30px",
                    fontWeight: "bold",
                    color:
                      criticalPercentage > 30
                        ? "#ef4444"
                        : "#22c55e",
                  }}
                >
                  {criticalPercentage}%
                </div>
              </div>

              <hr />

              <div className="health-item">
                <strong>Total Agents</strong>

                <p>{dashboard.agents}</p>
              </div>

              <div className="health-item">
                <strong>Online Agents</strong>

                <p>{dashboard.active_agents}</p>
              </div>

              <div className="health-item">
                <strong>Alerts Collected</strong>

                <p>{dashboard.total_alerts}</p>
              </div>

            </div>

          </div>

          <div className="dashboard-card">

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "15px",
              }}
            >
              <h2>Latest Security Alerts</h2>

              <span>
                {alerts.length} Alerts Loaded
              </span>
            </div>

            <AlertsTable alerts={alerts} />

          </div>

        </div>
      </div>
    </div>
  );
}