import { useEffect, useState } from "react";
import { getIntel } from "../services/socService";

export default function ThreatIntelligencePage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const res = await getIntel();
        setData(res);
      } catch (err) {
        setError(err.message || "Failed to load threat intelligence.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <>
      {error && <div className="panel error-panel">{error}</div>}

      {loading && <div className="loading">Loading threat intelligence feeds...</div>}

      {data && (
        <>
          <div className="feed-grid">
            {(data.feeds || []).map((f) => (
              <article className="metric blue" key={f.name}>
                <span>{f.name}</span>
                <strong>{f.status}</strong>
                <small>Updated: {f.updated}</small>
              </article>
            ))}
          </div>

          <section className="panel">
            <div className="panel-title">
              <h2>Observed Network Indicators</h2>
            </div>
            <table className="soc-table">
              <thead>
                <tr>
                  <th>Indicator (IP)</th>
                  <th>Type</th>
                  <th>Sightings</th>
                  <th>Confidence</th>
                  <th>Verdict</th>
                </tr>
              </thead>
              <tbody>
                {(data.indicators || []).map((i) => (
                  <tr key={i.value}>
                    <td className="mono">{i.value}</td>
                    <td>{i.type}</td>
                    <td>{i.sightings}</td>
                    <td>
                      <span className="badge medium">{i.confidence}</span>
                    </td>
                    <td>{i.verdict}</td>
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
