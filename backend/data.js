/* =========================================================
   EcoBin — Data layer (live API client)
   -----------------------------------------------------------
   Talks to the EcoBin backend (see /ecobin-backend). Every
   page script calls the same EcoBinAPI methods as before —
   only this file changed when we moved off mock data.

   Configure the backend's URL below if it isn't running on
   the default local port.
   ========================================================= */

// const ECOBIN_API_BASE = window.ECOBIN_API_BASE || "https://eco-bin-yfmb.onrender.com/api";

const EcoBinAPI = (() => {
  const TOKEN_KEY = "ecobin_token";
  const USER_KEY = "ecobin_user";

  function getToken() {
    return localStorage.getItem(TOKEN_KEY);
  }

  function setSession(token, user) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  function clearSession() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }

  async function request(path, options = {}) {
    const token = getToken();
    const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
    if (token) headers.Authorization = `Bearer ${token}`;

    let res;
    try {
      res = await fetch(`${ECOBIN_API_BASE}${path}`, { ...options, headers });
    } catch (err) {
      throw new Error("Could not reach the EcoBin server. Is the backend running?");
    }

    if (res.status === 401) {
      clearSession();
      if (!path.startsWith("/auth/login")) {
        window.location.href = "index.html";
      }
    }

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Request failed (${res.status})`);
    }
    return data;
  }

  return {
    // ---------------- Auth ----------------
    login: async (email, password) => {
      try {
        const data = await request("/auth/login", {
          method: "POST",
          body: JSON.stringify({ email, password }),
        });
        setSession(data.token, data.user);
        return { ok: true, user: data.user };
      } catch (err) {
        return { ok: false, error: err.message };
      }
    },

    register: async (name, email, password) => {
      try {
        const data = await request("/auth/register", {
          method: "POST",
          body: JSON.stringify({ name, email, password }),
        });
        setSession(data.token, data.user);
        return { ok: true, user: data.user };
      } catch (err) {
        return { ok: false, error: err.message };
      }
    },

    logout: () => {
      clearSession();
      window.location.href = "index.html";
    },

    isAuthenticated: () => Boolean(getToken()),

    getCurrentUser: async () => {
      const cached = localStorage.getItem(USER_KEY);
      if (cached) return JSON.parse(cached);
      return request("/auth/me");
    },

    // ---------------- Dashboard ----------------
    getDashboardStats: () => request("/dashboard/stats"),
    getCollectionPerformance: () => request("/dashboard/performance"),
    getLiveActivity: () => request("/dashboard/activity"),

    // ---------------- Bins ----------------
    getBins: () => request("/bins"),
    getBin: (id) => request(`/bins/${encodeURIComponent(id)}`),
    getBinEvents: (id) => request(`/bins/${encodeURIComponent(id)}/events`),
    createBin: (bin) => request("/bins", { method: "POST", body: JSON.stringify(bin) }),
    updateBin: (id, updates) =>
      request(`/bins/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(updates) }),

    // ---------------- Collection routes ----------------
    getRoutes: () => request("/routes"),
    createRoute: (route) => request("/routes", { method: "POST", body: JSON.stringify(route) }),
    updateRoute: (id, updates) =>
      request(`/routes/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(updates) }),

    // ---------------- Analytics ----------------
    getAnalytics: () => request("/analytics"),

    // ---------------- Reports ----------------
    getReports: () => request("/reports"),

    // ---------------- Team / settings ----------------
    getTeam: () => request("/users"),
    inviteTeamMember: (member) => request("/users/invite", { method: "POST", body: JSON.stringify(member) }),
    getSettings: () => request("/settings"),
    updateSettings: (settings) => request("/settings", { method: "PUT", body: JSON.stringify(settings) }),
  };
})();
