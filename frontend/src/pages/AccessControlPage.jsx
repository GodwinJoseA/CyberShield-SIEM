import { FiUser } from "react-icons/fi";

export default function AccessControlPage() {
  return (
    <section className="panel">
      <div className="panel-title">
        <div>
          <h2>Role-Based Access Control (RBAC)</h2>
          <small className="quiet">Architecture configured for enterprise permission scopes</small>
        </div>
      </div>

      <div className="role-grid">
        {[
          ["SOC Analyst", "Investigate alerts, manage cases, export reports, read threat intelligence"],
          ["SOC Manager", "Manage incident queues, assign case ownership, view executive reports"],
          ["Platform Administrator", "Configure platform integration, manage API keys, access audit logs"],
        ].map(([role, text]) => (
          <article className="role" key={role}>
            <FiUser />
            <h3>{role}</h3>
            <p>{text}</p>
            <span className="badge low">RBAC Ready</span>
          </article>
        ))}
      </div>
    </section>
  );
}
