import { apiFetch } from "./apiClient";

export async function getOverview(options = {}) {
  return await apiFetch("/api/soc/overview", options);
}

export async function getMitre(options = {}) {
  return await apiFetch("/api/soc/mitre", options);
}

export async function getIntel(options = {}) {
  return await apiFetch("/api/soc/threat-intelligence", options);
}

export async function getTimeline(options = {}) {
  return await apiFetch("/api/soc/timeline", options);
}

export async function getAgentHealth(options = {}) {
  return await apiFetch("/api/soc/agents/health", options);
}

export async function getReport(days = 7, options = {}) {
  return await apiFetch(`/api/soc/reports/executive?days=${days}`, options);
}

export async function getSystemStatus(options = {}) {
  return await apiFetch("/api/system/status", options);
}
