import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiRefreshCw, FiFolder } from "react-icons/fi";
import { listInvestigations } from "../services/investigationService";

export default function InvestigationsPage() {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadCases = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await listInvestigations();
      setCases(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Failed to load investigation cases.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCases();
  }, []);

  return (
    <section className="panel">
      <div className="panel-title">
        <div>
          <h2>Investigation Cases</h2>
          <small className="quiet">Persistent SQLite Incident Documentation</small>
        </div>
        <button className="button secondary" onClick={loadCases} disabled={loading}>
          <FiRefreshCw className={loading ? "spin" : ""} /> Refresh Cases
        </button>
      </div>

      {error && <div className="panel error-panel">{error}</div>}

      {loading && <div className="loading">Loading cases…</div>}

      {!loading && !error && (
        <div className="table-wrap">
          <table className="soc-table">
            <thead>
              <tr>
                <th>Alert ID</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Assigned Owner</th>
                <th>Notes Preview</th>
                <th>Last Updated</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {cases.map((c) => (
                <tr key={c.alert_id}>
                  <td className="mono">{c.alert_id}</td>
                  <td>
                    <span className={`badge ${c.status === "Resolved" ? "low" : c.status === "In Progress" ? "medium" : "high"}`}>
                      {c.status}
                    </span>
                  </td>
                  <td>{c.priority || "Medium"}</td>
                  <td>{c.owner || "Unassigned"}</td>
                  <td>{c.notes ? `${c.notes.slice(0, 50)}...` : "No notes"}</td>
                  <td className="mono">{c.updated_at?.replace("T", " ")}</td>
                  <td>
                    <Link className="text-link" to={`/alerts/${c.alert_id}`}>
                      Open Investigation
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && !error && cases.length === 0 && (
        <div className="empty">No investigation cases created yet. Click "Investigate" on any alert in the Incident Queue to record notes.</div>
      )}
    </section>
  );
}
