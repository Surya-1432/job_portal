// src/components/ProtectedRoute.jsx
import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children, role }) {
  const [loading, setLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [redirectPath, setRedirectPath] = useState("/");

  useEffect(() => {
    const checkAuth = () => {
      const access = localStorage.getItem("access");
      const userStr = localStorage.getItem("user");

      // Debug logs (only in dev)
      if (import.meta.env.MODE === "development") {
        console.log("🔒 ProtectedRoute Check:");
        console.log("Access token:", !!access);
        console.log("User data:", userStr);
        console.log("Required role:", role);
      }

      // No token — redirect to login page
      if (!access) {
        setRedirectPath(role === "employer" ? "/employer/login" : "/seeker/login");
        setIsAuthorized(false);
        setLoading(false);
        return;
      }

      // Parse user data safely
      let user = null;
      try {
        user = JSON.parse(userStr);
      } catch {
        localStorage.clear();
        setRedirectPath(role === "employer" ? "/employer/login" : "/seeker/login");
        setIsAuthorized(false);
        setLoading(false);
        return;
      }

      if (!user) {
        setRedirectPath(role === "employer" ? "/employer/login" : "/seeker/login");
        setIsAuthorized(false);
        setLoading(false);
        return;
      }

      // ✅ Role check
      const authorized =
        (role === "employer" && user.is_employer) ||
        (role === "jobseeker" && user.is_jobseeker);

      if (!authorized) {
        setRedirectPath(role === "employer" ? "/employer/login" : "/seeker/login");
        setIsAuthorized(false);
      } else {
        setIsAuthorized(true);
      }

      setLoading(false);
    };

    checkAuth();
  }, [role]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen text-xl">
        Checking authentication...
      </div>
    );
  }

  if (!isAuthorized) {
    return <Navigate to={redirectPath} replace />;
  }

  return children;
}
