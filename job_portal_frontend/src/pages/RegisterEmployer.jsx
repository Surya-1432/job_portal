import React, { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import { useAuth } from "../context/AuthContext";

export default function RegisterEmployer() {
  const [form, setForm] = useState({
    company_name: "",
    website: "",
    username: "",
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { login } = useAuth();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await api.post("register/employer/", form);
      await login(form.username, form.password);
    } catch (err) {
      console.error("❌ Employer registration failed:", err);
      setError(
        err.response?.data?.error ||
          err.response?.data?.detail ||
          "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-gray-900 via-emerald-950 to-black text-gray-100">
      {/* Home Button - Top Left */}
      <Link
        to="/"
        className="absolute top-6 left-6 bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 border border-white/20 z-10"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
        Home
      </Link>

      <div className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative">
        {/* Subtle glow background */}
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 via-emerald-400/10 to-transparent blur-3xl -z-10" />

        <div className="w-full max-w-md bg-gray-800/80 backdrop-blur-md p-8 rounded-2xl shadow-2xl border border-gray-700 relative">
          {/* Top accent glow */}
          <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-40 h-1 bg-gradient-to-r from-emerald-400 via-emerald-500 to-emerald-400 rounded-full shadow-md"></div>

          <div className="text-center mb-6">
            <div className="inline-block bg-gradient-to-r from-emerald-500 to-green-500 p-3 rounded-full mb-4">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <h2 className="text-3xl font-extrabold text-white tracking-wide">
              Employer Registration
            </h2>
            <p className="text-gray-400 mt-2">Create an account to post jobs</p>
          </div>

          {error && (
            <div className="bg-red-900/40 border border-red-600 text-red-400 px-4 py-3 rounded-lg mb-4 text-center animate-pulse">
              {error}
            </div>
          )}

          <form onSubmit={submit} className="space-y-5">
            <div>
              <label className="block text-gray-300 mb-2 text-sm font-medium">
                Company Name *
              </label>
              <input
                type="text"
                name="company_name"
                value={form.company_name}
                onChange={handleChange}
                className="w-full bg-gray-900/70 border border-gray-700 rounded-lg px-4 py-3 text-gray-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                placeholder="Enter your company name"
                required
                disabled={loading}
              />
            </div>

            <div>
              <label className="block text-gray-300 mb-2 text-sm font-medium">
                Website (optional)
              </label>
              <input
                type="url"
                name="website"
                value={form.website}
                onChange={handleChange}
                className="w-full bg-gray-900/70 border border-gray-700 rounded-lg px-4 py-3 text-gray-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                placeholder="https://example.com"
                disabled={loading}
              />
            </div>

            <div>
              <label className="block text-gray-300 mb-2 text-sm font-medium">
                Email *
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                className="w-full bg-gray-900/70 border border-gray-700 rounded-lg px-4 py-3 text-gray-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                placeholder="your.email@example.com"
                required
                disabled={loading}
              />
            </div>

            <div>
              <label className="block text-gray-300 mb-2 text-sm font-medium">
                Username *
              </label>
              <input
                type="text"
                name="username"
                value={form.username}
                onChange={handleChange}
                className="w-full bg-gray-900/70 border border-gray-700 rounded-lg px-4 py-3 text-gray-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                placeholder="Enter a username"
                required
                disabled={loading}
              />
            </div>

            <div>
              <label className="block text-gray-300 mb-2 text-sm font-medium">
                Password *
              </label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                className="w-full bg-gray-900/70 border border-gray-700 rounded-lg px-4 py-3 text-gray-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                placeholder="Enter your password"
                required
                disabled={loading}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-emerald-600 to-emerald-800 hover:from-emerald-700 hover:to-emerald-900 text-white font-semibold py-3 rounded-lg transition-all shadow-lg hover:shadow-emerald-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Creating Account...
                </span>
              ) : (
                "Create Account"
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-400 text-sm">
              Already registered?{" "}
              <Link
                to="/employer/login"
                className="text-emerald-400 hover:text-emerald-500 font-medium transition-colors"
              >
                Login here
              </Link>
            </p>
          </div>

          <div className="mt-4 text-center">
            <p className="text-gray-500 text-xs">
              Looking for a job?{" "}
              <Link
                to="/seeker/register"
                className="text-blue-400 hover:text-blue-500 font-medium transition-colors"
              >
                Register as Job Seeker
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}