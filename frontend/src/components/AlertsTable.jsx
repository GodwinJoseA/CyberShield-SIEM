import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAlerts } from "../services/alertsService";

const PAGE_SIZE = 10;

export default function AlertsTable() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [agentFilter, setAgentFilter] = useState("All");
  const [severityFilter, setSeverityFilter] = useState("All");

  const [sortField, setSortField] = useState("timestamp");
  const [sortDirection, setSortDirection] = useState("desc");

  const [page, setPage] = useState(1);

  const navigate = useNavigate();

  useEffect(() => {
    async function load() {
      try {
        const data = await getAlerts();
        setAlerts(Array.isArray(data) ? data : []);
      } catch {
        setError("Failed to load alerts");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  const agents = useMemo(() => {
    return [
      "All",
      ...new Set(
        alerts
          .map((a) => a.agent)
          .filter(Boolean)
      ),
    ];
  }, [alerts]);

  const severities = useMemo(() => {
    return [
      "All",
      ...new Set(
        alerts
          .map((a) => String(a.severity))
          .filter(Boolean)
      ),
    ];
  }, [alerts]);

  const filteredAlerts = useMemo(() => {
    let result = [...alerts];

    if (search.trim()) {
      const term = search.toLowerCase();

      result = result.filter((alert) => {
        return (
          String(alert.id ?? "").toLowerCase().includes(term) ||
          String(alert.agent ?? "").toLowerCase().includes(term) ||
          String(alert.severity ?? "").toLowerCase().includes(term) ||
          String(alert.description ?? "")
            .toLowerCase()
            .includes(term) ||
          String(alert.rule ?? "").toLowerCase().includes(term) ||
          String(alert.timestamp ?? "")
            .toLowerCase()
            .includes(term)
        );
      });
    }

    if (agentFilter !== "All") {
      result = result.filter((a) => a.agent === agentFilter);
    }

    if (severityFilter !== "All") {
      result = result.filter(
        (a) => String(a.severity) === severityFilter
      );
    }

    result.sort((a, b) => {
      let left = a[sortField];
      let right = b[sortField];

      if (sortField === "description") {
        left = a.description || a.rule || "";
        right = b.description || b.rule || "";
      }

      const leftNumber = Number(left);
      const rightNumber = Number(right);

      if (!Number.isNaN(leftNumber) && !Number.isNaN(rightNumber)) {
        return sortDirection === "asc"
          ? leftNumber - rightNumber
          : rightNumber - leftNumber;
      }

      left = String(left ?? "").toLowerCase();
      right = String(right ?? "").toLowerCase();

      if (left < right) return sortDirection === "asc" ? -1 : 1;
      if (left > right) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });

    return result;
  }, [
    alerts,
    search,
    agentFilter,
    severityFilter,
    sortField,
    sortDirection,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredAlerts.length / PAGE_SIZE)
  );

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  const paginatedAlerts = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredAlerts.slice(start, start + PAGE_SIZE);
  }, [filteredAlerts, page]);

  function changeSort(field) {
    if (sortField === field) {
      setSortDirection((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  }

  function sortIndicator(field) {
    if (sortField !== field) return "";
    return sortDirection === "asc" ? " ▲" : " ▼";
  }

  if (loading) {
    return <div className="card">Loading alerts...</div>;
  }

  if (error) {
    return <div className="card">{error}</div>;
  }

  return (
    <div className="card">
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "12px",
          marginBottom: "16px",
          alignItems: "center",
        }}
      >
        <input
          type="text"
          placeholder="Search alerts..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          style={{
            flex: "1",
            minWidth: "220px",
            padding: "8px",
          }}
        />

        <select
          value={agentFilter}
          onChange={(e) => {
            setAgentFilter(e.target.value);
            setPage(1);
          }}
          style={{ padding: "8px" }}
        >
          {agents.map((agent) => (
            <option key={agent} value={agent}>
              {agent}
            </option>
          ))}
        </select>

        <select
          value={severityFilter}
          onChange={(e) => {
            setSeverityFilter(e.target.value);
            setPage(1);
          }}
          style={{ padding: "8px" }}
        >
          {severities.map((severity) => (
            <option key={severity} value={severity}>
              {severity}
            </option>
          ))}
        </select>
      </div>

      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
        }}
      >
        <thead>
          <tr>
            <th
              style={{ cursor: "pointer" }}
              onClick={() => changeSort("id")}
            >
              ID{sortIndicator("id")}
            </th>

            <th
              style={{ cursor: "pointer" }}
              onClick={() => changeSort("timestamp")}
            >
              Time{sortIndicator("timestamp")}
            </th>

            <th
              style={{ cursor: "pointer" }}
              onClick={() => changeSort("agent")}
            >
              Agent{sortIndicator("agent")}
            </th>

            <th
              style={{ cursor: "pointer" }}
              onClick={() => changeSort("severity")}
            >
              Severity{sortIndicator("severity")}
            </th>

            <th
              style={{ cursor: "pointer" }}
              onClick={() => changeSort("description")}
            >
              Rule{sortIndicator("description")}
            </th>

            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {paginatedAlerts.length === 0 ? (
            <tr>
              <td
                colSpan={6}
                style={{
                  textAlign: "center",
                  padding: "20px",
                }}
              >
                No alerts found.
              </td>
            </tr>
          ) : (
            paginatedAlerts.map((alert) => (
              <tr key={alert.id}>
                <td>{alert.id}</td>

                <td>{alert.timestamp}</td>

                <td>{alert.agent}</td>

                <td>{alert.severity}</td>

                <td>{alert.description || alert.rule}</td>

                <td>
                  <button
                    onClick={() =>
                      navigate(`/alerts/${alert.id}`)
                    }
                  >
                    Investigate
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginTop: "16px",
          flexWrap: "wrap",
          gap: "10px",
        }}
      >
        <div>
          Showing{" "}
          {filteredAlerts.length === 0
            ? 0
            : (page - 1) * PAGE_SIZE + 1}
          {" - "}
          {Math.min(page * PAGE_SIZE, filteredAlerts.length)}
          {" of "}
          {filteredAlerts.length}
        </div>

        <div
          style={{
            display: "flex",
            gap: "8px",
            alignItems: "center",
          }}
        >
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            Previous
          </button>

          <span>
            Page {page} / {totalPages}
          </span>

          <button
            onClick={() =>
              setPage((p) => Math.min(totalPages, p + 1))
            }
            disabled={page === totalPages}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}