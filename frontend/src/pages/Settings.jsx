import { useState } from "react";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";

function Toggle({ value, onChange }) {
  return (
    <div
      onClick={() => onChange(!value)}
      style={{
        width: 58,
        height: 30,
        background: value ? "#2563eb" : "#374151",
        borderRadius: 999,
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        padding: 4,
        transition: "0.25s",
      }}
    >
      <div
        style={{
          width: 22,
          height: 22,
          borderRadius: "50%",
          background: "#fff",
          transform: value ? "translateX(28px)" : "translateX(0px)",
          transition: "0.25s",
        }}
      />
    </div>
  );
}

function Card({ title, children }) {
  return (
    <div
      style={{
        background: "#111827",
        border: "1px solid #1f2937",
        borderRadius: 18,
        padding: 25,
      }}
    >
      <h3
        style={{
          color: "#fff",
          marginTop: 0,
          marginBottom: 20,
        }}
      >
        {title}
      </h3>

      {children}
    </div>
  );
}

function Row({ title, description, value, onChange }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "18px 0",
        borderBottom: "1px solid #1f2937",
      }}
    >
      <div>
        <div
          style={{
            color: "#fff",
            fontWeight: 600,
            marginBottom: 6,
          }}
        >
          {title}
        </div>

        <div
          style={{
            color: "#94a3b8",
            fontSize: 14,
          }}
        >
          {description}
        </div>
      </div>

      <Toggle value={value} onChange={onChange} />
    </div>
  );
}

export default function Settings() {
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [desktopAlerts, setDesktopAlerts] = useState(true);
  const [apiLogs, setApiLogs] = useState(true);
  const [darkTheme, setDarkTheme] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [threatIntel, setThreatIntel] = useState(false);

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

        <main style={{ padding: 30 }}>
          <div style={{ marginBottom: 30 }}>
            <h1
              style={{
                color: "#fff",
                margin: 0,
                fontSize: 34,
              }}
            >
              Settings
            </h1>

            <p
              style={{
                color: "#94a3b8",
                marginTop: 8,
              }}
            >
              Configure CyberShield SIEM preferences and monitoring options.
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 24,
            }}
          >
            <Card title="Notifications">
              <Row
                title="Email Alerts"
                description="Receive email notifications for critical alerts."
                value={emailAlerts}
                onChange={setEmailAlerts}
              />

              <Row
                title="Desktop Notifications"
                description="Display browser notifications."
                value={desktopAlerts}
                onChange={setDesktopAlerts}
              />
            </Card>

            <Card title="System">
              <Row
                title="API Logging"
                description="Enable backend API request logging."
                value={apiLogs}
                onChange={setApiLogs}
              />

              <Row
                title="Dark Theme"
                description="Use enterprise SOC dark interface."
                value={darkTheme}
                onChange={setDarkTheme}
              />
            </Card>

            <Card title="Monitoring">
              <Row
                title="Auto Refresh"
                description="Refresh dashboard every 30 seconds."
                value={autoRefresh}
                onChange={setAutoRefresh}
              />

              <Row
                title="Threat Intelligence"
                description="Enable external threat feeds."
                value={threatIntel}
                onChange={setThreatIntel}
              />
            </Card>

            <Card title="Platform Information">
              <div
                style={{
                  color: "#cbd5e1",
                  lineHeight: 2,
                }}
              >
                <strong style={{ color: "#fff" }}>Platform</strong>
                <br />
                CyberShield SIEM
                <br />
                <br />

                <strong style={{ color: "#fff" }}>Version</strong>
                <br />
                v1.0.0
                <br />
                <br />

                <strong style={{ color: "#fff" }}>Backend</strong>
                <br />
                FastAPI
                <br />
                <br />

                <strong style={{ color: "#fff" }}>Status</strong>
                <br />
                <span style={{ color: "#22c55e" }}>
                  ● Operational
                </span>
              </div>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}