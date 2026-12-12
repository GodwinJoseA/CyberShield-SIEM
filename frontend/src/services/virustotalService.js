import { apiFetch } from "./apiClient";

export const getThreatIntel = async (ip) => {
  return await apiFetch(`/api/virustotal/${encodeURIComponent(ip)}`);
};
