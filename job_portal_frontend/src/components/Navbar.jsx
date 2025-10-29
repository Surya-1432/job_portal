import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/* Simple SVG icons inline so no extra dependency needed */
const MenuIcon = ({ className = "w-5 h-5" }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
  </svg>
);
const XIcon = ({ className = "w-5 h-5" }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
);

export default function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [userMenu, setUserMenu] = useState(false);

  return (
    <header className="w-full backdrop-blur-md bg-gray-950/70 border-b border-gray-800 sticky top-0 z-50 shadow-md">
      <div className="container mx-auto flex items-center justify-between px-5 py-4">
        {/* Logo + Brand */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-500 to-emerald-500 flex items-center justify-center shadow-md group-hover:scale-105 transition-transform duration-300">
            <svg viewBox="0 0 24 24" className="w-6 h-6 text-white">
              <path
                fill="currentColor"
                d="M3 12a9 9 0 1118 0 9 9 0 01-18 0zm9-6.5a1 1 0 100 2 1 1 0 000-2zM9 15l6-3v6l-6-3z"
              />
            </svg>
          </div>
          <div>
            <div className="text-lg font-bold text-white tracking-wide">
              Job<span className="text-indigo-400">Portal</span>
            </div>
            <div className="text-xs text-gray-400 -mt-0.5">Find talent • Find roles</div>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-5 text-gray-300">
          <Link to="/" className="hover:text-white hover:underline underline-offset-4 transition">
            Home
          </Link>

          {!user && (
            <>
              <Link
                to="/seeker/login"
                className="hover:text-indigo-400 transition"
              >
                Job Seeker
              </Link>
              <Link
                to="/employer/login"
                className="hover:text-emerald-400 transition"
              >
                Employer
              </Link>
            </>
          )}

          {user && user.is_jobseeker && (
            <Link
              to="/seeker/dashboard"
              className="hover:text-indigo-400 transition"
            >
              Dashboard
            </Link>
          )}
          {user && user.is_employer && (
            <Link
              to="/employer/dashboard"
              className="hover:text-emerald-400 transition"
            >
              Dashboard
            </Link>
          )}

          {user ? (
            <div className="relative">
              <button
                onClick={() => setUserMenu((v) => !v)}
                className="flex items-center gap-2 px-3 py-1 rounded-lg bg-gray-800/60 hover:bg-gray-700/70 transition"
              >
                <span className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-600 to-emerald-600 flex items-center justify-center text-sm font-semibold text-white">
                  {(user.username || "U").slice(0, 1).toUpperCase()}
                </span>
                <span className="text-sm text-gray-100">{user.username}</span>
              </button>

              {userMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-gray-900 border border-gray-700 rounded-lg shadow-lg py-2 animate-fadeIn">
                  <Link
                    to="/"
                    className="block px-4 py-2 text-sm hover:bg-gray-800 transition"
                  >
                    Profile
                  </Link>
                  <button
                    onClick={() => {
                      logout();
                      setUserMenu(false);
                    }}
                    className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-gray-800 transition"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/seeker/register"
              className="ml-3 bg-gradient-to-r from-indigo-600 to-emerald-600 hover:from-indigo-500 hover:to-emerald-500 text-white px-4 py-2 rounded-lg font-medium shadow-md transition-all"
            >
              Get Started
            </Link>
          )}
        </nav>

        {/* Mobile menu toggle */}
        <div className="md:hidden">
          <button
            onClick={() => setOpen((v) => !v)}
            className="p-2 text-gray-300 hover:text-white"
          >
            {open ? <XIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden bg-gray-950/95 border-t border-gray-800 animate-slideDown">
          <div className="flex flex-col px-6 py-4 text-gray-200 space-y-3">
            <Link to="/" onClick={() => setOpen(false)} className="hover:text-white">
              Home
            </Link>

            {!user && (
              <>
                <Link to="/seeker/login" onClick={() => setOpen(false)} className="hover:text-indigo-400">
                  Seeker Login
                </Link>
                <Link to="/seeker/register" onClick={() => setOpen(false)} className="hover:text-indigo-400">
                  Seeker Register
                </Link>
                <Link to="/employer/login" onClick={() => setOpen(false)} className="hover:text-emerald-400">
                  Employer Login
                </Link>
                <Link to="/employer/register" onClick={() => setOpen(false)} className="hover:text-emerald-400">
                  Employer Register
                </Link>
              </>
            )}

            {user && (
              <>
                <div className="pt-3 border-t border-gray-800">
                  <div className="pb-2 text-sm">
                    Signed in as{" "}
                    <strong className="text-white">{user.username}</strong>
                  </div>
                  {user.is_employer && (
                    <Link
                      to="/employer/dashboard"
                      onClick={() => setOpen(false)}
                      className="hover:text-emerald-400"
                    >
                      Employer Dashboard
                    </Link>
                  )}
                  {user.is_jobseeker && (
                    <Link
                      to="/seeker/dashboard"
                      onClick={() => setOpen(false)}
                      className="hover:text-indigo-400"
                    >
                      Jobseeker Dashboard
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      logout();
                      setOpen(false);
                    }}
                    className="mt-3 text-left text-red-400"
                  >
                    Logout
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
