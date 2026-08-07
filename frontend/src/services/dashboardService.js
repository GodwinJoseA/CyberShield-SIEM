const API_BASE = import.meta.env.VITE_API_URL || "/api";

export async function getDashboardData() {
  try {
    const response = await fetch(`${API_BASE}/dashboard`);

    if (!response.ok) {
      throw new Error("Failed to load dashboard data");
    }

    return await response.json();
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
