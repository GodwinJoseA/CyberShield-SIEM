import { apiFetch } from "./apiClient";

export async function getAgents(options = {}) {
  const data = await apiFetch("/api/agents", options);

  if (Array.isArray(data)) {
    return {
      items: data,
      agents: data,
      total: data.length,
      active: data.filter((a) => a.status?.toLowerCase() === "active").length,
      disconnected: data.filter((a) => a.status?.toLowerCase() !== "active").length,
      connection: { connected: true, message: "Connected" },
    };
  }

  return {
    items: data.items || data.agents || [],
    agents: data.items || data.agents || [],
    total: data.total || 0,
    active: data.active || 0,
    disconnected: data.disconnected || 0,
    connection: data.connection || { connected: false, message: "No data" },
  };
}

export async function getAgentHealthStatus(options = {}) {
  return await apiFetch("/api/soc/agents/health", options);
}
