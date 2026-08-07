import { apiFetch } from "./apiClient";

export async function getAlerts(filters = {}, options = {}) {
  const query = new URLSearchParams();
  query.set("limit", String(filters.limit || 100));
  if (filters.offset) query.set("offset", String(filters.offset));

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "" && key !== "limit" && key !== "offset") {
      query.set(key, String(value));
    }
  });

  const data = await apiFetch(`/api/alerts?${query.toString()}`, options);

  if (Array.isArray(data)) {
    return { items: data, total: data.length, limit: 100, offset: 0, has_more: false };
  }

  return {
    items: data.items || data.alerts || [],
    total: data.total || 0,
    limit: data.limit || 100,
    offset: data.offset || 0,
    has_more: Boolean(data.has_more),
  };
}

export async function getAlertById(id, options = {}) {
  return await apiFetch(`/api/alerts/${id}`, options);
}

export async function getRelatedAlerts(id, options = {}) {
  return await apiFetch(`/api/alerts/${id}/related`, options);
}
