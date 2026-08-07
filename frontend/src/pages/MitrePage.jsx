import { useEffect, useState } from "react";
import { getMitre } from "../services/socService";

export default function MitrePage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const res = await getMitre();
        setData(res);
      } catch (err) {
        setError(err.message || "Failed to load MITRE ATT&CK coverage.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <section className="panel">
      <div className="panel-title">
        <div>
          <h2>MITRE ATT&CK Framework Coverage</h2>
          <small className="quiet">Real detection telemetry mapped to tactics and techniques</small>
        </div>
      </div>

      {error && <div className="panel error-panel">{error}</div>}

      {loading && <div className="loading">Loading MITRE ATT&CK matrix...</div>}

      {data && (
        <div className="mitre-grid">
          {(data.tactics || []).map((t) => (
            <article className="tactic" key={t.id}>
              <header>
                <small>{t.id}</small>
                <b>{t.name}</b>
                <span className="badge low">{t.detections} Detections</span>
              </header>
              {t.techniques?.length ? (
                t.techniques.map((x) => (
                  <div className="technique" key={x.id}>
                    <small>{x.id}</small>
                    <span>{x.name}</span>
                    <em>{x.count}</em>
                  </div>
                ))
              ) : (
                <div className="empty small">No mapped detections in current window.</div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
