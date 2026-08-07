import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { FiArrowLeft, FiCopy, FiDownload, FiFileText, FiRefreshCw, FiSave, FiShield } from "react-icons/fi";

import SocLayout from "../components/SocLayout";
import { getAlertById, getRelatedAlerts } from "../services/alertsService";
import { getInvestigation, saveInvestigation } from "../services/investigationService";
import { getIntel } from "../services/socService";
import { exportAlertPDF } from "../utils/exportPDF";

function levelBadge(lvl) {
  const n = Number(lvl || 0);
  if (n >= 12) return <span className="badge critical">Critical (L{n})</span>;
  if (n >= 9) return <span className="badge high">High (L{n})</span>;
  if (n >= 5) return <span className="badge medium">Medium (L{n})</span>;
  return <span className="badge low">Low (L{n})</span>;
}

export default function AlertDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [alertData, setAlertData] = useState(null);
  const [related, setRelated] = useState([]);
  const [caseStatus, setCaseStatus] = useState("Open");
  const [owner, setOwner] = useState("Unassigned");
  const [priority, setPriority] = useState("Medium");
  const [notes, setNotes] = useState("");

  const [vtIntel, setVtIntel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saveStatus, setSaveStatus] = useState("");

  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();

    async function loadWorkspace() {
      setLoading(true);
      setError("");
      setSaveStatus("");

      try {
        const data = await getAlertById(id, { signal: controller.signal });
        if (!isMounted) return;

        setAlertData(data);
        setCaseStatus(data.status || "Open");
        setOwner(data.owner || "Unassigned");
        setPriority(data.priority || "Medium");
        setNotes(data.notes || "");

        // Fetch related alerts
        try {
          const rel = await getRelatedAlerts(id, { signal: controller.signal });
          if (isMounted) setRelated(rel || []);
        } catch (_) {}

        // Fetch VT if source IP is public
        const ip = data.source_ip;
        if (ip && ip !== "-" && ip !== "127.0.0.1" && !ip.startsWith("192.168.") && !ip.startsWith("10.")) {
          try {
            const intel = await getIntel({ signal: controller.signal });
            if (isMounted) setVtIntel(intel);
          } catch (_) {}
        }
      } catch (err) {
        if (isMounted) {
          if (err.status === 404) {
            setError("Alert not found.");
          } else {
            setError(err.message || "Failed to load alert details.");
          }
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadWorkspace();
    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [id]);

  const handleSave = async () => {
    if (!alertData) return;
    setSaveStatus("Saving...");
    try {
      await saveInvestigation(alertData.id, {
        status: caseStatus,
        owner,
        priority,
        notes,
      });
      setSaveStatus("Investigation saved successfully!");
      setTimeout(() => setSaveStatus(""), 4000);
    } catch (err) {
      setSaveStatus(`Failed to save: ${err.message}`);
    }
  };

  const handleDownloadJSON = () => {
    if (!alertData) return;
    const blob = new Blob([JSON.stringify(alertData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `alert_${alertData.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyJSON = () => {
    if (!alertData) return;
    navigator.clipboard.writeText(JSON.stringify(alertData.raw_event || alertData, null, 2));
    setSaveStatus("JSON copied to clipboard!");
    setTimeout(() => setSaveStatus(""), 3000);
  };

  return (
    <SocLayout>
      <div className="workspace">
        <div className="page-heading">
          <div>
            <p className="eyebrow">SECURITY OPERATIONS CENTER</p>
            <h1>Investigation Workspace</h1>
            <p>Deep-dive alert analysis and incident response documentation.</p>
          </div>
          <div className="button-group">
            <button className="button secondary" onClick={() => navigate("/alerts")}>
              <FiArrowLeft /> Back to Incidents
            </button>
            <button className="button secondary" onClick={() => window.location.reload()}>
              <FiRefreshCw /> Retry
            </button>
          </div>
        </div>

        {loading && <div className="loading">Loading investigation workspace…</div>}

        {error && (
          <div className="panel error-panel">
            <h2>Unable to load investigation</h2>
            <p>{error}</p>
            <button className="button" onClick={() => navigate("/alerts")}>
              Return to Incident Queue
            </button>
          </div>
        )}

        {!loading && !error && alertData && (
          <>
            <section className="panel">
              <div className="panel-title">
                <div>
                  <h2>Alert Summary</h2>
                  <small className="mono">ID: {alertData.id}</small>
                </div>
                {levelBadge(alertData.severity)}
              </div>

              <div className="metrics-grid">
                <article className="metric blue">
                  <span>Endpoint Agent</span>
                  <strong>{alertData.agent_name || "Unknown"}</strong>
                  <small>{alertData.agent_ip || "No IP"}</small>
                </article>
                <article className="metric red">
                  <span>Event ID / Channel</span>
                  <strong>{alertData.event_id || "—"}</strong>
                  <small>{alertData.event_channel || "—"}</small>
                </article>
                <article className="metric green">
                  <span>User / Account</span>
                  <strong>{alertData.username || "—"}</strong>
                  <small>Target Account</small>
                </article>
                <article className="metric purple">
                  <span>Network IPs</span>
                  <strong>{alertData.source_ip || "Internal"}</strong>
                  <small>Dst: {alertData.destination_ip || "—"}</small>
                </article>
              </div>

              <div className="detail-box">
                <h3>Rule Description</h3>
                <p>{alertData.description}</p>
                <small className="quiet">Timestamp: {alertData.timestamp?.replace("T", " ")}</small>
              </div>
            </section>

            <section className="panel">
              <div className="panel-title">
                <h2>MITRE ATT&CK Mapping</h2>
              </div>
              <div className="mitre-detail">
                <p><strong>Tactics:</strong> {Array.isArray(alertData.mitre?.tactic) ? alertData.mitre.tactic.join(", ") : (alertData.mitre?.tactic || "—")}</p>
                <p><strong>Technique:</strong> {Array.isArray(alertData.mitre?.technique) ? alertData.mitre.technique.join(", ") : (alertData.mitre?.technique || "—")}</p>
                <p><strong>Technique ID:</strong> {Array.isArray(alertData.mitre?.id) ? alertData.mitre.id.join(", ") : (alertData.mitre?.id || "—")}</p>
              </div>
            </section>

            {vtIntel && (
              <section className="panel">
                <div className="panel-title">
                  <h2>Threat Intelligence Enrichment</h2>
                </div>
                <div className="intel-detail">
                  <p>Source IP {alertData.source_ip} evaluated against VirusTotal feeds.</p>
                </div>
              </section>
            )}

            {related.length > 0 && (
              <section className="panel">
                <div className="panel-title">
                  <h2>Related Events ({related.length})</h2>
                </div>
                <div className="data-list">
                  {related.map((rel) => (
                    <Link to={`/alerts/${rel.id}`} key={rel.id} className="alert-row">
                      <div className="alert-copy">
                        <b>{rel.description}</b>
                        <small>{rel.timestamp}</small>
                      </div>
                      <span className="badge low">L{rel.severity}</span>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            <section className="panel">
              <div className="panel-title">
                <h2>Case Documentation & Response</h2>
                {saveStatus && <span className="save-toast">{saveStatus}</span>}
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="caseStatus">Case Status</label>
                  <select id="caseStatus" value={caseStatus} onChange={(e) => setCaseStatus(e.target.value)}>
                    <option value="Open">Open</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                    <option value="False Positive">False Positive</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="caseOwner">Assigned Owner</label>
                  <input id="caseOwner" value={owner} onChange={(e) => setOwner(e.target.value)} placeholder="e.g. Analyst Godwin" />
                </div>

                <div className="form-group">
                  <label htmlFor="casePriority">Priority</label>
                  <select id="casePriority" value={priority} onChange={(e) => setPriority(e.target.value)}>
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="caseNotes">Analyst Investigation Notes</label>
                <textarea id="caseNotes" rows={5} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Document root cause, indicators, and mitigation steps..." />
              </div>

              <div className="button-group">
                <button className="button" onClick={handleSave}>
                  <FiSave /> Save Case Notes
                </button>
                <button className="button secondary" onClick={() => exportAlertPDF(alertData, notes, caseStatus)}>
                  <FiFileText /> Export PDF Report
                </button>
                <button className="button secondary" onClick={handleDownloadJSON}>
                  <FiDownload /> Download JSON
                </button>
                <button className="button secondary" onClick={handleCopyJSON}>
                  <FiCopy /> Copy JSON
                </button>
              </div>
            </section>

            <section className="panel">
              <div className="panel-title">
                <h2>Raw Event Payload</h2>
              </div>
              <pre className="json-box">{JSON.stringify(alertData.raw_event || alertData, null, 2)}</pre>
            </section>
          </>
        )}
      </div>
    </SocLayout>
  );
}
