import { useEffect, useState } from "react";
import { FiDownload, FiCheckCircle } from "react-icons/fi";
import { getReport } from "../services/socService";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export default function ReportsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const res = await getReport(7);
        setData(res);
      } catch (err) {
        setError(err.message || "Failed to load executive report.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const exportBriefingPDF = () => {
    if (!data) return;
    const doc = new jsPDF();
    doc.setFontSize(22);
    doc.text("CyberShield Executive Security Briefing", 14, 20);
    doc.setFontSize(10);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 28);

    autoTable(doc, {
      startY: 35,
      head: [["Metric", "Value"]],
      body: [
        ["Reporting Window", `${data.period_days || 7} Days`],
        ["Total Alerts Observed", String(data.headline?.alerts || 0)],
        ["Critical Findings", String(data.headline?.critical || 0)],
        ["Endpoint Coverage", String(data.headline?.coverage || "0/0")],
      ],
    });

    doc.save("CyberShield_Executive_Briefing.pdf");
  };

  return (
    <section className="panel">
      <div className="panel-title">
        <div>
          <h2>Executive Security Briefing</h2>
          <small className="quiet">7-day aggregated threat summary</small>
        </div>
        <button className="button" onClick={exportBriefingPDF} disabled={!data}>
          <FiDownload /> Export Briefing PDF
        </button>
      </div>

      {error && <div className="panel error-panel">{error}</div>}

      {loading && <div className="loading">Generating executive report...</div>}

      {data && (
        <>
          <div className="metrics-grid">
            <article className="metric blue">
              <span>Alerts Observed</span>
              <strong>{data.headline?.alerts}</strong>
              <small>{data.period_days}-day reporting window</small>
            </article>
            <article className="metric red">
              <span>Critical Findings</span>
              <strong>{data.headline?.critical}</strong>
              <small>Requires leadership visibility</small>
            </article>
            <article className="metric green">
              <span>Endpoint Coverage</span>
              <strong>{data.headline?.coverage}</strong>
              <small>Active reporting endpoints</small>
            </article>
          </div>

          <h3>Recommended Actions</h3>
          <ul className="findings">
            {(data.findings || []).map((f) => (
              <li key={f}>
                <FiCheckCircle /> {f}
              </li>
            ))}
          </ul>

          <h3>Top Detection Rules</h3>
          {(data.top_rules || []).map(([rule, count]) => (
            <div className="rule" key={rule}>
              <span>{rule}</span>
              <b>{count} events</b>
            </div>
          ))}
        </>
      )}
    </section>
  );
}
