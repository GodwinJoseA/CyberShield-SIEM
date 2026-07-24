const API_BASE = "http://127.0.0.1:8000";

export async function getAlerts() {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_BASE}/alerts/`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to load alerts");
  }

  return await response.json();
}

export async function getAlertById(id) {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_BASE}/alerts/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to load alert");
  }

  return await response.json();
}