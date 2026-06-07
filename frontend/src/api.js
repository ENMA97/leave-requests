const BASE = "/api";

function getToken() {
  return localStorage.getItem("lab_token");
}

async function request(method, path, body) {
  const headers = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(BASE + path, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

export const api = {
  // Auth
  login: (username, password) => request("POST", "/auth/login", { username, password }),
  me:    () => request("GET", "/auth/me"),

  // Inventory
  getInventory: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request("GET", `/inventory${q ? "?" + q : ""}`);
  },
  addItem:    (data)     => request("POST",   "/inventory", data),
  updateItem: (id, data) => request("PUT",    `/inventory/${id}`, data),
  deleteItem: (id)       => request("DELETE", `/inventory/${id}`),
  moveStock:  (id, data) => request("POST",   `/inventory/${id}/move`, data),
  getMoves:   ()         => request("GET",    "/inventory/moves/log"),

  // Orders
  getOrders:    ()         => request("GET",  "/orders"),
  createOrder:  (data)     => request("POST", "/orders", data),
  approveOrder: (id)       => request("PUT",  `/orders/${id}/approve`),
  rejectOrder:  (id, reason) => request("PUT", `/orders/${id}/reject`, { reason }),
  receiveOrder: (id)       => request("PUT",  `/orders/${id}/receive`),

  // Maintenance
  getMaintenance:    ()         => request("GET",  "/maintenance"),
  createMaintenance: (data)     => request("POST", "/maintenance", data),
  updateMaintenance: (id, data) => request("PUT",  `/maintenance/${id}`, data),

  // Inspection
  getInspectionItems: ()     => request("GET",    "/inspection/items"),
  addInspectionItem:  (data) => request("POST",   "/inspection/items", data),
  updateInspectionItem: (id, data) => request("PUT", `/inspection/items/${id}`, data),
  deleteInspectionItem: (id) => request("DELETE", `/inspection/items/${id}`),

  getTodayRound:   ()         => request("GET",  "/inspection/rounds/today"),
  getRounds:       (date)     => request("GET",  `/inspection/rounds${date ? "?date=" + date : ""}`),
  updateCheck:     (id, data) => request("PUT",  `/inspection/checks/${id}`, data),
  approveRound:    (id)       => request("POST", `/inspection/rounds/${id}/approve`),

  getDevices:    ()         => request("GET",    "/inspection/devices"),
  addDevice:     (data)     => request("POST",   "/inspection/devices", data),
  updateDevice:  (id, data) => request("PUT",    `/inspection/devices/${id}`, data),
  deleteDevice:  (id)       => request("DELETE", `/inspection/devices/${id}`),

  // Users
  getUsers:     ()         => request("GET",    "/users"),
  addUser:      (data)     => request("POST",   "/users", data),
  setUserRole:  (id, role) => request("PUT",    `/users/${id}/role`, { role }),
  setUserActive:(id, active) => request("PUT",  `/users/${id}/active`, { active }),
  deleteUser:   (id)       => request("DELETE", `/users/${id}`),

  // Reports
  getDashboard: () => request("GET", "/reports/dashboard"),
  getExpiry:    () => request("GET", "/reports/expiry"),
  getLowStock:  () => request("GET", "/reports/low-stock"),
};

export function saveToken(token) { localStorage.setItem("lab_token", token); }
export function clearToken()     { localStorage.removeItem("lab_token"); }
export function hasToken()       { return !!getToken(); }
