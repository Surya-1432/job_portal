import React from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { Briefcase, Users } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-gray-950 via-gray-900 to-gray-800 text-gray-100">
      <Navbar />

      <main className="flex-1 flex flex-col items-center justify-center px-6 py-20 text-center">
        <div className="max-w-4xl">
          <h1 className="text-5xl sm:text-6xl font-extrabold mb-6 leading-tight">
            Find your next{" "}
            <span className="text-indigo-400 drop-shadow-md">Career</span>{" "}
            or the perfect{" "}
            <span className="text-emerald-400 drop-shadow-md">Hire</span>
          </h1>

          <p className="text-gray-300 text-lg max-w-2xl mx-auto mb-12">
            A next-generation job portal where employers can post openings, job seekers
            can apply seamlessly, and both can manage everything from elegant dashboards.
          </p>

          <div className="flex flex-wrap justify-center gap-8">
            {/* Employer Card */}
            <div className="bg-gray-800/60 backdrop-blur-lg border border-gray-700 rounded-2xl p-8 w-72 hover:shadow-lg hover:shadow-indigo-600/20 transition-all duration-300">
              <div className="flex justify-center mb-4">
                <Briefcase className="text-emerald-400 w-10 h-10" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-4">
                For Employers
              </h3>
              <p className="text-gray-400 mb-6 text-sm">
                Post jobs, review applications, and manage hiring from a single dashboard.
              </p>
              <div className="space-y-3">
                <Link
                  to="/employer/login"
                  className="block w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 rounded-lg transition"
                >
                  Login
                </Link>
                <Link
                  to="/employer/register"
                  className="block w-full border border-emerald-600 text-emerald-400 hover:bg-emerald-600/10 font-medium py-2 rounded-lg transition"
                >
                  Register
                </Link>
              </div>
            </div>

            {/* Seeker Card */}
            <div className="bg-gray-800/60 backdrop-blur-lg border border-gray-700 rounded-2xl p-8 w-72 hover:shadow-lg hover:shadow-emerald-600/20 transition-all duration-300">
              <div className="flex justify-center mb-4">
                <Users className="text-emerald-400 w-10 h-10" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-4">
                For Job Seekers
              </h3>
              <p className="text-gray-400 mb-6 text-sm">
                Browse jobs, apply instantly, and track your applications easily.
              </p>
              <div className="space-y-3">
                <Link
                  to="/seeker/login"
                  className="block w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 rounded-lg transition"
                >
                  Login
                </Link>
                <Link
                  to="/seeker/register"
                  className="block w-full border border-emerald-600 text-emerald-400 hover:bg-emerald-600/10 font-medium py-2 rounded-lg transition"
                >
                  Register
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
