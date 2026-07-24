import { useEffect, useState } from "react";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import { getAgents } from "../services/agentsService";

function StatusBadge({ status }) {
  const colors = {
    Active: "#22c55e",
    Disconnected: "#ef4444",
    Pending: "#f59e0b",
  };

  const color = colors[status] || "#64748b";

  return (
    <span
      style={{
        background: `${color}20`,
        color,
        padding: "6px 14px",
        borderRadius: 30,
        fontSize: 13,
        fontWeight: 600,
      }}
    >
      {status}
    </span>
  );
}

function Agents() {
  const [agents, setAgents] = useState([]);

  useEffect(() => {
    loadAgents();
  }, []);

  async function loadAgents() {
    try {
      const data = await getAgents();
      setAgents(data);
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        background: "#020617",
      }}
    >
      <Sidebar />

      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Header />

        <main
          style={{
            padding: 30,
          }}
        >
          <div style={{ marginBottom: 25 }}>
            <h1
              style={{
                color: "#fff",
                fontSize: 34,
                margin: 0,
              }}
            >
              Endpoint Agents
            </h1>

            <p
              style={{
                color: "#94a3b8",
                marginTop: 8,
              }}
            >
              Monitor every endpoint connected to CyberShield SIEM.
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4,1fr)",
              gap: 20,
              marginBottom: 25,
            }}
          >
            <div
              style={{
                background: "#111827",
                border: "1px solid #1f2937",
                borderRadius: 16,
                padding: 20,
              }}
            >
              <div style={{ color: "#94a3b8" }}>Total Agents</div>
              <div
                style={{
                  color: "#fff",
                  fontSize: 34,
                  fontWeight: 700,
                  marginTop: 8,
                }}
              >
                {agents.length}
              </div>
            </div>

            <div
              style={{
                background: "#111827",
                border: "1px solid #1f2937",
                borderRadius: 16,
                padding: 20,
              }}
            >
              <div style={{ color: "#94a3b8" }}>Active</div>
              <div
                style={{
                  color: "#22c55e",
                  fontSize: 34,
                  fontWeight: 700,
                  marginTop: 8,
                }}
              >
                {agents.filter((a) => a.status === "Active").length}
              </div>
            </div>

            <div
              style={{
                background: "#111827",
                border: "1px solid #1f2937",
                borderRadius: 16,
                padding: 20,
              }}
            >
              <div style={{ color: "#94a3b8" }}>Disconnected</div>
              <div
                style={{
                  color: "#ef4444",
                  fontSize: 34,
                  fontWeight: 700,
                  marginTop: 8,
                }}
              >
                {agents.filter((a) => a.status === "Disconnected").length}
              </div>
            </div>

            <div
              style={{
                background: "#111827",
                border: "1px solid #1f2937",
                borderRadius: 16,
                padding: 20,
              }}
            >
              <div style={{ color: "#94a3b8" }}>Health</div>
              <div
                style={{
                  color: "#3b82f6",
                  fontSize: 34,
                  fontWeight: 700,
                  marginTop: 8,
                }}
              >
                98%
              </div>
            </div>
          </div>

          <div
            style={{
              background: "#111827",
              border: "1px solid #1f2937",
              borderRadius: 18,
              overflow: "hidden",
            }}
          >
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
              }}
            >
              <thead>
                <tr style={{ background: "#0f172a" }}>
                  {[
                    "Agent",
                    "Operating System",
                    "IP Address",
                    "Version",
                    "Status",
                  ].map((title) => (
                    <th
                      key={title}
                      style={{
                        color: "#cbd5e1",
                        textAlign: "left",
                        padding: 16,
                        fontWeight: 600,
                      }}
                    >
                      {title}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {agents.map((agent, index) => (
                  <tr
                    key={index}
                    style={{
                      borderTop: "1px solid #1f2937",
                    }}
                  >
                    <td
                      style={{
                        color: "#fff",
                        padding: 16,
                        fontWeight: 600,
                      }}
                    >
                      {agent.name}
                    </td>

                    <td
                      style={{
                        color: "#cbd5e1",
                        padding: 16,
                      }}
                    >
                      {agent.os}
                    </td>

                    <td
                      style={{
                        color: "#93c5fd",
                        padding: 16,
                      }}
                    >
                      {agent.ip}
                    </td>

                    <td
                      style={{
                        color: "#cbd5e1",
                        padding: 16,
                      }}
                    >
                      {agent.version}
                    </td>

                    <td
                      style={{
                        padding: 16,
                      }}
                    >
                      <StatusBadge status={agent.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </main>
      </div>
    </div>
  );
}

export default Agents;