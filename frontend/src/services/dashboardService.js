import { apiFetch } from "./apiClient";

export async function getDashboardData() {
  try {
    return await apiFetch("/api/dashboard");
  } catch (error) {
    console.error("Dashboard Service Error:", error);

    return {
      total_alerts: 0,
      critical_alerts: 0,
      agents: 0,
      active_agents: 0,
    };
  }
}
