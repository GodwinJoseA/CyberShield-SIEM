import { useEffect, useState } from "react";
import { getAgents } from "../services/agentsService";

export default function AgentsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const res = await getAgents();
        setData(res);
      } catch (err) {
        setError(err.message || "Failed to load agent inventory.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const conn = data?.connection || {};

  return (
    <>
      {data && !conn.connected && (
        <div className="notice-banner">
          Wazuh API notice: {conn.message}. Displaying endpoints observed in live OpenSearch telemetry.
        </div>
      )}

      {error && <div className="panel error-panel">{error}</div>}

      {loading && <div className="loading">Connecting to endpoint agent directory...</div>}

      {data && (
        <>
          <div className="metrics-grid three">
            <article className="metric blue">
              <span>Managed Endpoints</span>
              <strong>{data.total}</strong>
              <small>Enrolled endpoints</small>
            </article>
            <article className="metric green">
              <span>Healthy Endpoints</span>
              <strong>{data.active}</strong>
              <small>Active & reporting</small>
            </article>
            <article className="metric red">
              <span>Attention Needed</span>
              <strong>{data.disconnected}</strong>
              <small>Disconnected or pending</small>
            </article>
          </div>

          <section className="panel">
            <div className="panel-title">
              <h2>Endpoint Inventory</h2>
            </div>
            <table className="soc-table">
              <thead>
                <tr>
                  <th>Agent Name</th>
                  <th>Agent ID</th>
                  <th>Operating System</th>
                  <th>IP Address</th>
                  <th>Group</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {(data.items || []).map((a) => (
                  <tr key={a.id}>
                    <td><b>{a.name}</b></td>
                    <td className="mono">{a.id}</td>
                    <td>{a.os}</td>
                    <td className="mono">{a.ip}</td>
                    <td>{a.group || "Default"}</td>
                    <td>
                      <span className={`badge ${a.status?.toLowerCase() === "active" ? "low" : "high"}`}>
                        {a.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </>
      )}
    </>
  );
}
