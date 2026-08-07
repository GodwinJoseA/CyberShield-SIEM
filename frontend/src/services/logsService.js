import { apiFetch } from "./apiClient";

export async function getLogs(paramsString = "", options = {}) {
  const endpoint = paramsString ? `/api/logs?${paramsString}` : "/api/logs";
  return await apiFetch(endpoint, options);
}
