import { useEffect, useMemo, useState } from "react";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import AlertsTable from "../components/AlertsTable";
import { getAlerts } from "../services/alertsService";

function Alerts() {
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    async function loadAlerts() {
      try {
        const data = await getAlerts();
        setAlerts(Array.isArray(data) ? data : []);
      } catch {
        setAlerts([]);
      }
    }

    loadAlerts();
  }, []);

  const statistics = useMemo(() => {
    const stats = {
      total: alerts.length,
      critical: 0,
      high: 0,
      medium: 0,
      low: 0,
    };

    alerts.forEach((alert) => {
      const value = String(alert.severity).toLowerCase();

      if (value === "critical" || value === "15") stats.critical++;
      else if (value === "high" || value === "12") stats.high++;
      else if (value === "medium" || value === "8") stats.medium++;
      else stats.low++;
    });

    return stats;
  }, [alerts]);

  const cardStyle = {
    background: "#111827",
    border: "1px solid #1f2937",
    borderRadius: 18,
    padding: 24,
    transition: "0.2s",
  };

  return (
    <div
      style={{
        display: "flex",
        background: "#020617",
        minHeight: "100vh",
      }}
    >
      <Sidebar />

      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Header />

        <main
          style={{
            padding: 30,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 30,
              flexWrap: "wrap",
              gap: 15,
            }}
          >
            <div>
              <h1
                style={{
                  color: "#fff",
                  margin: 0,
                  fontSize: 34,
                }}
              >
                Security Alerts
              </h1>

              <p
                style={{
                  color: "#94a3b8",
                  marginTop: 10,
                }}
              >
                Enterprise Security Operations Center
              </p>
            </div>

            <div
              style={{
                color: "#22c55e",
                fontWeight: 600,
                fontSize: 15,
              }}
            >
                ● Connected to CyberShield
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))",
              gap: 20,
              marginBottom: 25,
            }}
          >
            <div style={cardStyle}>
              <div
                style={{
                  color: "#94a3b8",
                  fontSize: 14,
                }}
              >
                Total Alerts
              </div>

              <div
                style={{
                  fontSize: 38,
                  marginTop: 10,
                  color: "#ffffff",
                  fontWeight: 700,
                }}
              >
                {statistics.total}
              </div>
            </div>

            <div style={cardStyle}>
              <div
                style={{
                  color: "#94a3b8",
                  fontSize: 14,
                }}
              >
                Critical
              </div>

              <div
                style={{
                  color: "#ef4444",
                  fontSize: 38,
                  marginTop: 10,
                  fontWeight: 700,
                }}
              >
                {statistics.critical}
              </div>
            </div>

            <div style={cardStyle}>
              <div
                style={{
                  color: "#94a3b8",
                  fontSize: 14,
                }}
              >
                High
              </div>

              <div
                style={{
                  color: "#fb923c",
                  fontSize: 38,
                  marginTop: 10,
                  fontWeight: 700,
                }}
              >
                {statistics.high}
              </div>
            </div>

            <div style={cardStyle}>
              <div
                style={{
                  color: "#94a3b8",
                  fontSize: 14,
                }}
              >
                Medium
              </div>

              <div
                style={{
                  color: "#facc15",
                  fontSize: 38,
                  marginTop: 10,
                  fontWeight: 700,
                }}
              >
                {statistics.medium}
              </div>
            </div>

            <div style={cardStyle}>
              <div
                style={{
                  color: "#94a3b8",
                  fontSize: 14,
                }}
              >
                Low
              </div>

              <div
                style={{
                  color: "#22c55e",
                  fontSize: 38,
                  marginTop: 10,
                  fontWeight: 700,
                }}
              >
                {statistics.low}
              </div>
            </div>
          </div>

          <div
            style={{
              background: "#0f172a",
              borderRadius: 18,
              border: "1px solid #1e293b",
              padding: 20,
            }}
          >
            <AlertsTable />
          </div>
        </main>
      </div>
    </div>
  );
}

export default Alerts;