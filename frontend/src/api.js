const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) }
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.message || `Request failed (${response.status})`);
  return payload;
}

export const api = {
  dashboard: () => request("/dashboard"),
  equipment: (search = "") => request(`/equipment?search=${encodeURIComponent(search)}`),
  createEquipment: (body) => request("/equipment", { method: "POST", body: JSON.stringify(body) }),
  updateEquipment: (id, body) => request(`/equipment/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  deleteEquipment: (id) => request(`/equipment/${id}`, { method: "DELETE" }),
  workOrders: (search = "", status = "") => request(`/work-orders?search=${encodeURIComponent(search)}&status=${encodeURIComponent(status)}`),
  createWorkOrder: (body) => request("/work-orders", { method: "POST", body: JSON.stringify(body) }),
  updateWorkOrder: (id, body) => request(`/work-orders/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  deleteWorkOrder: (id) => request(`/work-orders/${id}`, { method: "DELETE" })
};
