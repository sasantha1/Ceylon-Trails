// Talks to the Express backend. Because the backend also serves this
// frontend as static files, relative paths work in both dev and production.
const API_BASE = "/api";

async function apiGet(path) {
  const res = await fetch(`${API_BASE}${path}`);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return res.json();
}

async function apiPost(path, data) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return body;
}

const Api = {
  getDestinations: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return apiGet(`/destinations${qs ? `?${qs}` : ""}`);
  },
  getDestination: (id) => apiGet(`/destinations/${id}`),
  getRegions: () => apiGet("/regions"),
  getTours: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return apiGet(`/tours${qs ? `?${qs}` : ""}`);
  },
  getTour: (id) => apiGet(`/tours/${id}`),
  sendContact: (payload) => apiPost("/contact", payload),
  subscribe: (email) => apiPost("/subscribe", { email }),
};
