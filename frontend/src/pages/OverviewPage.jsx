import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { FiArrowUpRight, FiRefreshCw } from "react-icons/fi";
import { getOverview } from "../services/socService";

export default function OverviewPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getOverview();
      setData(res);
    } catch (err) {
      setError(err.message || "Failed to load security overview.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const timer = setInterval(loadData, 20000);
    return () => clearInterval(timer);
  }, []);

  const metrics = data?.metrics || {};
  const alertChart = useMemo(() => {
    return (data?.recent_alerts || []).slice().reverse().map((a, i) => ({
      name: `T-${i + 1}`,
      alerts: a.severity || 0,
    }));
  }, [data]);

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">SECURITY OPERATIONS CENTER</p>
          <h1>Security Overview</h1>
          <p>Live visibility across your cyber defense environment.</p>
        </div>
        <button className="button secondary" onClick={loadData} disabled={loading}>
          <FiRefreshCw className={loading ? "spin" : ""} /> Refresh
        </button>
      </div>

      {error && <div className="panel error-panel">{error}</div>}

      {loading && !data && <div className="loading">Connecting to security telemetry…</div>}

      {data && (
        <>
          <div className="metrics-grid">
            <article className="metric green">
              <span>Security Score</span>
              <strong>{metrics.security_score ?? "—"}/100</strong>
              <small>CyberShield Risk Heuristic</small>
            </article>
            <article className="metric blue">
              <span>Active Incidents</span>
              <strong>{metrics.alerts ?? 0}</strong>
              <small>{metrics.critical || 0} critical requiring action</small>
            </article>
            <article className="metric red">
              <span>Critical Detections</span>
              <strong>{metrics.critical ?? 0}</strong>
              <small>In current telemetry window</small>
            </article>
            <article className="metric purple">
              <span>Endpoint Coverage</span>
              <strong>{metrics.active_agents ?? 0}/{metrics.agents ?? 0}</strong>
              <small>Agents reporting live</small>
            </article>
          </div>

          <div className="dashboard-grid">
            <section className="panel">
              <div className="panel-title">
                <h2>Detection Activity Trend</h2>
                <small className="quiet">Recent 8 events</small>
              </div>
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={alertChart}>
                  <defs>
                    <linearGradient id="activityGrad" x1="0" x2="0" y1="0" y2="1">
                      <stop stopColor="#4f7cff" stopOpacity={0.4} />
                      <stop offset="1" stopColor="#4f7cff" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#22304a" vertical={false} />
                  <XAxis dataKey="name" stroke="#71809c" />
                  <YAxis stroke="#71809c" />
                  <Tooltip />
                  <Area type="monotone" dataKey="alerts" stroke="#75a2ff" fill="url(#activityGrad)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </section>

            <section className="panel">
              <div className="panel-title">
                <h2>Severity Distribution</h2>
              </div>
              <ResponsiveContainer width="100%" height={230}>
                <PieChart>
                  <Pie data={data.severity || []} dataKey="value" innerRadius={55} outerRadius={85} paddingAngle={4}>
                    {(data.severity || []).map((_, i) => (
                      <Cell key={i} fill={["#2bc48a", "#ffbd4a", "#ff7a59", "#ff5370"][i % 4]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </section>
          </div>

          <section className="panel">
            <div className="panel-title">
              <h2>Newest Incidents</h2>
              <Link className="text-link" to="/alerts">View all in Incident Queue</Link>
            </div>

            <div className="data-list">
              {(data.recent_alerts || []).map((a) => (
                <Link to={`/alerts/${a.id}`} className="alert-row" key={a.id}>
                  <span className={`severity-dot ${a.severity >= 12 ? "critical" : a.severity >= 9 ? "high" : a.severity >= 5 ? "medium" : "low"}`} />
                  <div className="alert-copy">
                    <b>{a.description || "Security alert"}</b>
                    <small>{a.agent_name || "Unknown endpoint"} · {a.timestamp?.replace("T", " ")}</small>
                  </div>
                  <span className="badge">L{a.severity}</span>
                  <FiArrowUpRight />
                </Link>
              ))}
              {(!data.recent_alerts || data.recent_alerts.length === 0) && (
                <div className="empty">No alerts received in the current window.</div>
              )}
            </div>
          </section>
        </>
      )}
    </>
  );
}
