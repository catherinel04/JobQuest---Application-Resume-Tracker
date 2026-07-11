const BASE = "/api";

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    let message = `Request failed: ${res.status}`;
    try {
      const body = await res.json();
      message = body.error || message;
    } catch (_) {
      /* ignore */
    }
    throw new Error(message);
  }
  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  // Applications
  listApplications: (params = {}) => {
    const qs = new URLSearchParams(
      Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== ""))
    ).toString();
    return request(`/applications${qs ? `?${qs}` : ""}`);
  },
  getLocations: () => request("/applications/meta/locations"),
  createApplication: (data) => request("/applications", { method: "POST", body: JSON.stringify(data) }),
  getApplication: (id) => request(`/applications/${id}`),
  updateApplication: (id, data) => request(`/applications/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  updateStatus: (id, status, date) =>
    request(`/applications/${id}/status`, { method: "PATCH", body: JSON.stringify({ status, date }) }),
  deleteApplication: (id) => request(`/applications/${id}`, { method: "DELETE" }),
  addRound: (id, data) => request(`/applications/${id}/rounds`, { method: "POST", body: JSON.stringify(data) }),
  updateRound: (id, roundId, data) =>
    request(`/applications/${id}/rounds/${roundId}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteRound: (id, roundId) => request(`/applications/${id}/rounds/${roundId}`, { method: "DELETE" }),
  addAppTodo: (id, data) => request(`/applications/${id}/todos`, { method: "POST", body: JSON.stringify(data) }),

  // Todos
  listTodos: () => request("/todos"),
  createTodo: (data) => request("/todos", { method: "POST", body: JSON.stringify(data) }),
  updateTodo: (id, data) => request(`/todos/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteTodo: (id) => request(`/todos/${id}`, { method: "DELETE" }),

  // Resumes
  listResumes: () => request("/resumes"),
  createResume: (data) => request("/resumes", { method: "POST", body: JSON.stringify(data) }),
  updateResume: (id, data) => request(`/resumes/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteResume: (id) => request(`/resumes/${id}`, { method: "DELETE" }),
  reviewResume: async (id, { resumeText, targetRole, file }) => {
    if (file) {
      const form = new FormData();
      form.append("file", file);
      if (targetRole) form.append("targetRole", targetRole);
      const res = await fetch(`${BASE}/resumes/${id}/review`, { method: "POST", body: form });
      if (!res.ok) throw new Error("Review failed");
      return res.json();
    }
    return request(`/resumes/${id}/review`, {
      method: "POST",
      body: JSON.stringify({ resumeText, targetRole }),
    });
  },

  // Profile
  getProfile: () => request("/profile"),
  updateProfile: (data) => request("/profile", { method: "PUT", body: JSON.stringify(data) }),

  // Stats
  getStats: () => request("/stats"),
};
