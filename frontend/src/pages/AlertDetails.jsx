import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import { getAlertById } from "../services/alertsService";
import { getThreatIntel } from "../services/virustotalService";
import { exportAlertPDF } from "../utils/exportPDF";
import { getInvestigation, saveInvestigation } from "../services/investigationService";

function getSeverity(level) {
  const value = Number(level);

  if (value >= 12)
    return { label: "Critical", color: "#ef4444" };

  if (value >= 8)
    return { label: "High", color: "#f97316" };

  if (value >= 4)
    return { label: "Medium", color: "#facc15" };

  return { label: "Low", color: "#22c55e" };
}

export default function AlertDetails() {
  const { id } = useParams();

  const [alert, setAlert] = useState(null);
  const [status, setStatus] = useState("Open");
  const [notes, setNotes] = useState("");

  const [intel, setIntel] = useState(null);
  const [loadingIntel, setLoadingIntel] = useState(false);

  useEffect(() => {
    loadAlert();
  }, []);

  async function loadAlert() {
    try {
      const data = await getAlertById(id);

      setAlert(data);
      setStatus(data.status || "Open");
      setNotes(data.notes || "");
      try {
        const investigation = await getInvestigation(id);
        setStatus(investigation.status || "Open");
        setNotes(investigation.notes || "");
      } catch (e) {}

      setIntel(null);
      setLoadingIntel(false);

      if (
        data.source_ip &&
        data.source_ip.trim() !== "" &&
        data.source_ip !== "-"
      ) {
        try {
          setLoadingIntel(true);
          const vt = await getThreatIntel(data.source_ip);
          setIntel(vt);
        } catch (e) {
          console.error("VirusTotal Error:", e);
        } finally {
          setLoadingIntel(false);
        }
      }
    } catch (err) {
      console.error(err);
    }
  }

  if (!alert) {
    return (
      <div className="loading-screen">
        Loading Investigation...
      </div>
    );
  }

  const severity = getSeverity(alert.severity);

  return (
    <div className="app-container">
      <Sidebar />

      <div className="main-content">
        <Header />

        <div className="dashboard-container">

          <h1>🔍 Alert Investigation</h1>

          <div
            className="card"
            style={{
              marginTop: 25,
              padding: 25,
            }}
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 30,
              }}
            >
              <div>
                <h2>Alert Information</h2>

                <p><strong>ID:</strong> {alert.id}</p>

                <p><strong>Agent:</strong> {alert.agent}</p>

                <p><strong>Rule:</strong> {alert.rule}</p>

                <p><strong>Rule ID:</strong> {alert.rule_id || "-"}</p>

                <p>
                  <strong>Timestamp:</strong>{" "}
                  {alert.timestamp?.replace("T", " ")}
                </p>
              </div>

              <div>
                <h2>Severity</h2>

                <span
                  style={{
                    background: severity.color + "20",
                    color: severity.color,
                    padding: "8px 18px",
                    borderRadius: 25,
                    fontWeight: "bold",
                    display: "inline-block",
                    marginBottom: 20,
                  }}
                >
                  {severity.label}
                </span>

                <p><strong>Source IP:</strong> {alert.source_ip || "-"}</p>

                <p><strong>Destination IP:</strong> {alert.destination_ip || "-"}</p>

                <p><strong>User:</strong> {alert.username || "-"}</p>
              </div>
            </div>
          </div>

          <div
            className="card"
            style={{
              marginTop: 25,
              padding: 25,
            }}
          >
            <h2>MITRE ATT&CK</h2>

            <p>
              <strong>Technique:</strong>{" "}
              {alert.mitre?.technique?.join(", ") || "-"}
            </p>

            <p>
              <strong>Technique ID:</strong>{" "}
              {alert.mitre?.id?.join(", ") || "-"}
            </p>

            <p>
              <strong>Tactic:</strong>{" "}
              {alert.mitre?.tactic?.join(", ") || "-"}
            </p>
          </div>

          <div
            className="card"
            style={{
              marginTop: 25,
              padding: 25,
            }}
          >
            <h2>🛡 Threat Intelligence (VirusTotal)</h2>

            {!alert.source_ip ? (
              <p>This alert has no Source IP. VirusTotal lookup is not available.</p>
            ) : loadingIntel ? (
              <p>Loading threat intelligence...</p>
            ) : intel ? (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 25,
                  marginTop: 20,
                }}
              >
                <div>
                  <p><strong>IP Address:</strong> {intel.ip}</p>
                  <p><strong>Country:</strong> {intel.country || "-"}</p>
                  <p><strong>ASN:</strong> {intel.asn}</p>
                  <p><strong>Network:</strong> {intel.network}</p>
                  <p><strong>Reputation:</strong> {intel.reputation}</p>
                </div>

                <div>
                  <p style={{ color: "#22c55e", fontWeight: "bold" }}>
                    ✔ Harmless : {intel.harmless}
                  </p>

                  <p style={{ color: "#facc15", fontWeight: "bold" }}>
                    ⚠ Suspicious : {intel.suspicious}
                  </p>

                  <p style={{ color: "#ef4444", fontWeight: "bold" }}>
                    ❌ Malicious : {intel.malicious}
                  </p>

                  <p style={{ color: "#3b82f6", fontWeight: "bold" }}>
                    ❔ Undetected : {intel.undetected}
                  </p>
                </div>
              </div>
            ) : (
              <p>No threat intelligence available.</p>
            )}
          </div>

          <div
            className="card"
            style={{
              marginTop: 25,
              padding: 25,
            }}
          >
            <h2>Investigation</h2>

            <label>Status</label>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              style={{
                width: "100%",
                marginTop: 10,
                marginBottom: 20,
                padding: 12,
                borderRadius: 10,
              }}
            >
              <option>Open</option>
              <option>In Progress</option>
              <option>Resolved</option>
              <option>False Positive</option>
            </select>

            <label>Analyst Notes</label>

            <textarea
              rows={6}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Write your investigation notes..."
              style={{
                width: "100%",
                marginTop: 10,
                padding: 15,
                borderRadius: 10,
              }}
            />

            <div
              style={{
                display: "flex",
                gap: 15,
                marginTop: 20,
              }}
            >
              <button
                onClick={async()=>{try{await saveInvestigation(alert.id,{status,notes,updated_at:new Date().toISOString()});alert("Investigation saved successfully!");}catch(e){alert("Failed to save investigation.");}}}
                style={{
                  padding: "12px 24px",
                  background: "#2563eb",
                  color: "#fff",
                  border: "none",
                  borderRadius: 8,
                  cursor: "pointer",
                }}
              >
                Save Investigation
              </button>

              <button
                onClick={() => exportAlertPDF(alert, notes, status)}
                style={{
                  padding: "12px 24px",
                  background: "#16a34a",
                  color: "#fff",
                  border: "none",
                  borderRadius: 8,
                  cursor: "pointer",
                }}
              >
                Export PDF
              </button>
            </div>
          </div>

          <div
            className="card"
            style={{
              marginTop: 25,
              padding: 25,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <h2>Raw JSON</h2>

              <button
                onClick={() =>
                  navigator.clipboard.writeText(
                    JSON.stringify(alert.raw_log, null, 2)
                  )
                }
                style={{
                  padding: "10px 20px",
                  background: "#2563eb",
                  color: "#fff",
                  border: "none",
                  borderRadius: 8,
                  cursor: "pointer",
                }}
              >
                Copy JSON
              </button>
            </div>

            <pre
              style={{
                marginTop: 20,
                overflow: "auto",
                maxHeight: 500,
                color: "#22c55e",
              }}
            >
              {JSON.stringify(alert.raw_log, null, 2)}
            </pre>
          </div>

        </div>
      </div>
    </div>
  );
}