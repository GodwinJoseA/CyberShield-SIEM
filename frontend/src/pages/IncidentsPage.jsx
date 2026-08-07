import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiRefreshCw, FiSearch } from "react-icons/fi";
import { getAlerts } from "../services/alertsService";

export default function IncidentsPage() {
  const [filters, setFilters] = useState({
    agent_name: "",
    event_id: "",
    channel: "",
    severity: "",
    search: "",
    range: "24h",
  });

  const [pageData, setPageData] = useState({ items: [], total: 0, limit: 50, offset: 0, has_more: false });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState("");

  const ranges = {
    "15m": 15 * 60e3,
    "1h": 60 * 60e3,
    "24h": 24 * 60 * 60e3,
    "7d": 7 * 24 * 60 * 60e3,
  };

  const loadAlerts = async (offset = 0) => {
    setLoading(true);
    setError("");

    const query = { limit: 50, offset };
    if (filters.agent_name.trim()) query.agent_name = filters.agent_name.trim();
    if (filters.event_id.trim()) query.event_id = filters.event_id.trim();
    if (filters.channel.trim()) query.channel = filters.channel.trim();
    if (filters.severity) query.severity = filters.severity;
    if (filters.search.trim()) query.search = filters.search.trim();

    if (filters.range !== "all" && ranges[filters.range]) {
      query.from_time = new Date(Date.now() - ranges[filters.range]).toISOString();
    }

    try {
      const res = await getAlerts(query);
      setPageData(res);
      setLastUpdated(new Date().toLocaleTimeString());
    } catch (err) {
      setError(err.message || "Failed to load alerts.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAlerts(0);
  }, []);

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      loadAlerts(0);
    }
  };

  const currentPage = Math.floor(pageData.offset / pageData.limit) + 1;
  const totalPages = Math.max(1, Math.ceil(pageData.total / pageData.limit));

  return (
    <section className="panel">
      <div className="panel-title">
        <div>
          <h2>Incident Queue</h2>
          <small className="quiet">{lastUpdated ? `Last refresh ${lastUpdated}` : "Connecting telemetry..."}</small>
        </div>
        <button className="button secondary" onClick={() => loadAlerts(0)} disabled={loading}>
          <FiRefreshCw className={loading ? "spin" : ""} /> Refresh
        </button>
      </div>

      <div className="log-filters">
        <select value={filters.range} onChange={(e) => setFilters({ ...filters, range: e.target.value })}>
          <option value="15m">Last 15 minutes</option>
          <option value="1h">Last hour</option>
          <option value="24h">Last 24 hours</option>
          <option value="7d">Last 7 days</option>
          <option value="all">All time</option>
        </select>

        <input
          value={filters.agent_name}
          onChange={(e) => setFilters({ ...filters, agent_name: e.target.value })}
          onKeyDown={handleKeyDown}
          placeholder="Agent name (e.g. Godwin)"
        />

        <input
          value={filters.event_id}
          onChange={(e) => setFilters({ ...filters, event_id: e.target.value })}
          onKeyDown={handleKeyDown}
          placeholder="Event ID (e.g. 4624, 4625)"
        />

        <input
          value={filters.channel}
          onChange={(e) => setFilters({ ...filters, channel: e.target.value })}
          onKeyDown={handleKeyDown}
          placeholder="Channel (e.g. Security)"
        />

        <select value={filters.severity} onChange={(e) => setFilters({ ...filters, severity: e.target.value })}>
          <option value="">All Severities</option>
          <option value="low">Low (L0-4)</option>
          <option value="medium">Medium (L5-8)</option>
          <option value="high">High (L9-11)</option>
          <option value="critical">Critical (L12-16)</option>
        </select>

        <button className="button" onClick={() => loadAlerts(0)} disabled={loading}>
          <FiSearch /> Apply Filters
        </button>
      </div>

      {error && <div className="panel error-panel">{error}</div>}

      <div className="table-wrap">
        <table className="soc-table">
          <thead>
            <tr>
              <th>Time</th>
              <th>Severity</th>
              <th>Alert Description</th>
              <th>Agent</th>
              <th>Event ID</th>
              <th>Channel</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {pageData.items.map((alert) => (
              <tr key={alert.id}>
                <td className="mono">{alert.timestamp?.replace("T", " ")}</td>
                <td>
                  <span className={`badge ${alert.severity >= 12 ? "critical" : alert.severity >= 9 ? "high" : alert.severity >= 5 ? "medium" : "low"}`}>
                    L{alert.severity}
                  </span>
                </td>
                <td>{alert.description}</td>
                <td>{alert.agent_name}</td>
                <td className="mono">{alert.event_id || "—"}</td>
                <td>{alert.event_channel || "—"}</td>
                <td>
                  <Link className="text-link" to={`/alerts/${alert.id}`}>
                    Investigate
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {!loading && !error && pageData.items.length === 0 && (
        <div className="empty">No Wazuh alerts match the selected filters.</div>
      )}

      <div className="pagination">
        <span>
          Showing {pageData.offset + 1} - {Math.min(pageData.offset + pageData.limit, pageData.total)} of {pageData.total} items
        </span>
        <div className="button-group">
          <button
            className="button secondary"
            disabled={pageData.offset === 0 || loading}
            onClick={() => loadAlerts(Math.max(0, pageData.offset - pageData.limit))}
          >
            Previous
          </button>
          <span className="quiet">
            Page {currentPage} of {totalPages}
          </span>
          <button
            className="button secondary"
            disabled={!pageData.has_more || loading}
            onClick={() => loadAlerts(pageData.offset + pageData.limit)}
          >
            Next
          </button>
        </div>
      </div>
    </section>
  );
}
