const API = "http://127.0.0.1:8000";

export async function getInvestigation(alertId) {
  const response = await fetch(`${API}/investigations/${alertId}`);

  if (!response.ok) {
    throw new Error("Failed to load investigation");
  }

  return await response.json();
}

export async function saveInvestigation(alertId, investigation) {
  const response = await fetch(`${API}/investigations/${alertId}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(investigation),
  });

  if (!response.ok) {
    throw new Error("Failed to save investigation");
  }

  return await response.json();
}