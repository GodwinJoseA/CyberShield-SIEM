import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getTimeline } from "../services/socService";

export default function TimelinePage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const res = await getTimeline();
        setData(res);
      } catch (err) {
        setError(err.message || "Failed to load attack timeline.");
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
          <h2>Attack Timeline & Correlated Event Stream</h2>
        </div>
      </div>

      {error && <div className="panel error-panel">{error}</div>}

      {loading && <div className="loading">Loading attack timeline...</div>}

      {data && (
        <div className="timeline">
          {(data.events || []).map((e) => (
            <div className="timeline-event" key={e.id}>
              <span className={`severity-dot ${e.severity?.toLowerCase()}`} />
              <time className="mono">{e.time?.replace("T", " ")}</time>
              <div>
                <b>{e.title}</b>
                <small>{e.agent} {e.source_ip && `· IP: ${e.source_ip}`}</small>
              </div>
              <Link className="text-link" to={`/alerts/${e.id}`}>
                Investigate
              </Link>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
