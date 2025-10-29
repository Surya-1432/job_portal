import React, { createContext, useContext, useEffect, useState } from "react";
import api from "../api";
import { useNavigate } from "react-router-dom";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const navigate = useNavigate();
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("user")) || null
  );
  const [access, setAccess] = useState(localStorage.getItem("access") || null);
  const [refresh, setRefresh] = useState(localStorage.getItem("refresh") || null);
  const [loading, setLoading] = useState(true);

  // ✅ Initialize user session
  useEffect(() => {
    const init = async () => {
      if (!access) {
        setLoading(false);
        return;
      }

      try {
        console.log("🔄 Initializing auth context with access:", access);
        api.defaults.headers.common["Authorization"] = `Bearer ${access}`;
        const res = await api.get("users/me/");
        console.log("✅ User data loaded:", res.data);
        setUser(res.data);
      } catch (err) {
        console.warn("⚠️ Access token invalid, trying refresh...");
        await refreshAccessToken();
      } finally {
        setLoading(false);
      }
    };

    // Delay slightly to ensure token setup
    if (access) setTimeout(init, 200);
    else setLoading(false);
  }, [access]);

  // ✅ Auto-refresh token every 4 minutes
  useEffect(() => {
    if (!refresh) return;

    const id = setInterval(() => {
      console.log("🔄 Auto-refreshing token...");
      refreshAccessToken();
    }, 4 * 60 * 1000); // every 4 min

    return () => clearInterval(id);
  }, [refresh]);

  // ✅ Login
  const login = async (username, password) => {
    try {
      console.log("🔐 Logging in...");
      const res = await api.post("login/", { username, password });
      console.log("✅ Login success:", res.data);

      const { access, refresh, user } = res.data;

      localStorage.setItem("access", access);
      localStorage.setItem("refresh", refresh);
      localStorage.setItem("user", JSON.stringify(user));

      setAccess(access);
      setRefresh(refresh);
      setUser(user);

      api.defaults.headers.common["Authorization"] = `Bearer ${access}`;

      if (user.is_employer) navigate("/employer/dashboard");
      else if (user.is_jobseeker) navigate("/seeker/dashboard");
      else navigate("/");

      return { success: true };
    } catch (err) {
      console.error("❌ Login error:", err);
      throw err;
    }
  };

  // ✅ Refresh access token
  const refreshAccessToken = async () => {
    const r = localStorage.getItem("refresh") || refresh;
    if (!r) {
      console.log("⚠️ No refresh token found, logging out...");
      logout();
      return;
    }

    try {
      console.log("🔄 Refreshing access token...");
      const res = await api.post("token/refresh/", { refresh: r });
      const newAccess = res.data.access;

      if (!newAccess) throw new Error("No access token in refresh response");

      localStorage.setItem("access", newAccess);
      setAccess(newAccess);
      api.defaults.headers.common["Authorization"] = `Bearer ${newAccess}`;
      console.log("✅ Access token refreshed");

      try {
        const userRes = await api.get("users/me/");
        setUser(userRes.data);
        localStorage.setItem("user", JSON.stringify(userRes.data));
      } catch (e) {
        console.warn("⚠️ Could not fetch user after refresh:", e);
      }
    } catch (err) {
      console.error("❌ Token refresh failed:", err);
      logout();
    }
  };

  // ✅ Logout
  const logout = () => {
    console.log("👋 Logging out...");
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    localStorage.removeItem("user");
    setAccess(null);
    setRefresh(null);
    setUser(null);
    delete api.defaults.headers.common["Authorization"];
    navigate("/");
  };

  return (
    <AuthContext.Provider value={{ user, access, refresh, login, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
