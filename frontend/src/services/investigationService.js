import { apiFetch } from "./apiClient";

export async function getInvestigation(alertId, options = {}) {
  return await apiFetch(`/api/investigations/${alertId}`, options);
}

export async function saveInvestigation(alertId, data, options = {}) {
  return await apiFetch(`/api/investigations/${alertId}`, {
    method: "PUT",
    body: JSON.stringify(data),
    ...options,
  });
}

export async function listInvestigations(options = {}) {
  return await apiFetch("/api/investigations", options);
}
