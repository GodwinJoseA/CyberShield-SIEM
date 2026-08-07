import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiRefreshCw, FiSearch, FiRotateCcw, FiExternalLink } from "react-icons/fi";
import { getLogs } from "../services/logsService";

export default function LogExplorerPage() {
  const navigate = useNavigate();

  const [filters, setFilters] = useState({
    range: "all",
    agent: "",
    eventId: "",
    channel: "",
    severity: "",
    search: "",
  });

  const [result, setResult] = useState({
    items: [],
    total: 0,
    source_index: "",
    archive_enabled: false,
    fallback_used: false,
    warning: null,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const ranges = {
    "15m": 15 * 60e3,
    "1h": 60 * 60e3,
    "24h": 24 * 60 * 60e3,
    "7d": 7 * 24 * 60 * 60e3,
  };

  const loadLogs = async (offset = 0) => {
    setLoading(true);
    setError("");

    const params = new URLSearchParams({ limit: "100", offset: String(offset) });
    if (filters.agent.trim()) params.set("agent", filters.agent.trim());
    if (filters.eventId.trim()) params.set("event_id", filters.eventId.trim());
    if (filters.channel.trim()) params.set("channel", filters.channel.trim());
    if (filters.severity) params.set("severity", filters.severity);
    if (filters.search.trim()) params.set("search", filters.search.trim());

    if (filters.range !== "all" && ranges[filters.range]) {
      params.set("since", new Date(Date.now() - ranges[filters.range]).toISOString());
    }

    try {
      const res = await getLogs(params.toString());
      setResult({
        items: res.items || res.logs || [],
        total: res.total || 0,
        source_index: res.source_index || "",
        archive_enabled: Boolean(res.archive_enabled),
        fallback_used: Boolean(res.fallback_used),
        warning: res.warning || null,
      });
    } catch (err) {
      setError(err.message || "Failed to load log explorer data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs(0);
  }, []);

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      loadLogs(0);
    }
  };

  const handleReset = () => {
    setFilters({
      range: "all",
      agent: "",
      eventId: "",
      channel: "",
      severity: "",
      search: "",
    });
    loadLogs(0);
  };

  return (
    <section className="panel">
      <div className="panel-title">
        <div>
          <h2>Log Explorer</h2>
          <small className="quiet">Total events observed: {result.total}</small>
        </div>
        <div className="button-group">
          <button className="button secondary" onClick={handleReset}>
            <FiRotateCcw /> Reset Filters
          </button>
          <button className="button secondary" onClick={() => loadLogs(0)} disabled={loading}>
            <FiRefreshCw className={loading ? "spin" : ""} /> Refresh
          </button>
        </div>
      </div>

      {result.warning && <div className="notice-banner">{result.warning}</div>}

      <div className="log-filters">
        <select value={filters.range} onChange={(e) => setFilters({ ...filters, range: e.target.value })}>
          <option value="all">All time</option>
          <option value="15m">Last 15 minutes</option>
          <option value="1h">Last hour</option>
          <option value="24h">Last 24 hours</option>
          <option value="7d">Last 7 days</option>
        </select>

        <input
          value={filters.agent}
          onChange={(e) => setFilters({ ...filters, agent: e.target.value })}
          onKeyDown={handleKeyDown}
          placeholder="Agent name (e.g. Godwin)"
        />

        <input
          value={filters.eventId}
          onChange={(e) => setFilters({ ...filters, eventId: e.target.value })}
          onKeyDown={handleKeyDown}
          placeholder="Event ID (e.g. 4624)"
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

        <input
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          onKeyDown={handleKeyDown}
          placeholder="Search log message text..."
        />

        <button className="button" onClick={() => loadLogs(0)} disabled={loading}>
          <FiSearch /> Apply Filters
        </button>
      </div>

      {error && <div className="panel error-panel">{error}</div>}

      <div className="table-wrap">
        <table className="soc-table">
          <thead>
            <tr>
              <th>Time</th>
              <th>Endpoint</th>
              <th>Event ID</th>
              <th>Channel</th>
              <th>Provider</th>
              <th>Event Message</th>
              <th style={{ textAlign: "right" }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {result.items.map((l) => (
              <tr
                key={l.id}
                onClick={() => navigate(`/alerts/${l.id}`)}
                style={{ cursor: "pointer" }}
                title="Click to open investigation workspace"
              >
                <td className="mono">{l.timestamp?.replace("T", " ")}</td>
                <td>{l.agent}</td>
                <td className="mono">{l.event_id || "—"}</td>
                <td>{l.channel || "—"}</td>
                <td>{l.provider || "Wazuh"}</td>
                <td>{l.message}</td>
                <td style={{ textAlign: "right" }}>
                  <button
                    className="button secondary"
                    style={{ padding: "4px 9px", fontSize: "11px" }}
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/alerts/${l.id}`);
                    }}
                  >
                    <FiExternalLink /> Investigate
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {!loading && !error && result.items.length === 0 && (
        <div className="empty">No events match these filters. Try "All time" or clear search parameters.</div>
      )}
    </section>
  );
}
