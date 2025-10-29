// src/App.jsx
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import LoginEmployer from "./pages/LoginEmployer";
import RegisterEmployer from "./pages/RegisterEmployer";
import LoginSeeker from "./pages/LoginSeeker";
import RegisterSeeker from "./pages/RegisterSeeker";
import EmployerDashboard from "./pages/EmployerDashboard";
import SeekerDashboard from "./pages/SeekerDashboard";
import ProtectedRoute from "./components/ProtectedRoute";

export default function App() {
  return (
    <Routes>
      {/* 🏠 Public Routes */}
      <Route path="/" element={<Home />} />
      <Route path="/employer/login" element={<LoginEmployer />} />
      <Route path="/employer/register" element={<RegisterEmployer />} />
      <Route path="/seeker/login" element={<LoginSeeker />} />
      <Route path="/seeker/register" element={<RegisterSeeker />} />

      {/* 🔐 Protected Routes */}
      <Route
        path="/employer/dashboard"
        element={
          <ProtectedRoute role="employer">
            <EmployerDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/seeker/dashboard"
        element={
          <ProtectedRoute role="jobseeker">
            <SeekerDashboard />
          </ProtectedRoute>
        }
      />

      {/* 🚧 Catch-all route for 404 */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
