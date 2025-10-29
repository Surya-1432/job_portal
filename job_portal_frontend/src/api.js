import axios from "axios";

const BASE_URL = "http://127.0.0.1:8000/api/";

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// 🔑 Attach access token to every request
api.interceptors.request.use(
  (config) => {
    const access = localStorage.getItem("access");
    if (access) {
      config.headers.Authorization = `Bearer ${access}`; // ✅ fixed missing backticks
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ⚙️ Automatically handle 401 (token expired) and refresh it
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If unauthorized and not already retried & not login/refresh call
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url.includes("login/") &&
      !originalRequest.url.includes("token/refresh/")
    ) {
      originalRequest._retry = true;

      const refresh = localStorage.getItem("refresh");
      if (!refresh) {
        console.warn("⚠️ No refresh token found — user must re-login.");
        localStorage.removeItem("access");
        window.location.href = "/";
        return Promise.reject(error);
      }

      try {
        console.log("🔄 Refreshing access token...");
        const res = await axios.post(`${BASE_URL}token/refresh/`, { refresh });

        if (res.status === 200 && res.data.access) {
          const newAccess = res.data.access;
          localStorage.setItem("access", newAccess);

          // Update axios defaults and retry original request
          api.defaults.headers.common["Authorization"] = `Bearer ${newAccess}`;
          originalRequest.headers.Authorization = `Bearer ${newAccess}`;

          console.log("✅ Token refreshed, retrying request...");
          return api(originalRequest);
        }
      } catch (refreshError) {
        console.error("❌ Refresh token failed:", refreshError);
        localStorage.removeItem("access");
        localStorage.removeItem("refresh");
        window.location.href = "/";
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
