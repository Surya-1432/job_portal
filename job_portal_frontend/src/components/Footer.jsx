import React from "react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 border-t border-gray-800 text-gray-400 mt-16">
      <div className="container mx-auto px-6 py-10">
        {/* Top Section */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div>
            <h3 className="text-xl font-semibold text-white mb-3">Job<span className="text-indigo-400">Portal</span></h3>
            <p className="text-sm leading-relaxed text-gray-400">
              A modern job platform connecting <span className="text-emerald-400 font-medium">employers</span> and{" "}
              <span className="text-indigo-400 font-medium">job seekers</span> with simplicity and style.
            </p>
          </div>

          <div>
            <h4 className="text-sm uppercase font-semibold text-gray-300 mb-3 tracking-wide">For Job Seekers</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/seeker/register" className="hover:text-indigo-400 transition">Register</Link></li>
              <li><Link to="/seeker/login" className="hover:text-indigo-400 transition">Login</Link></li>
              <li><Link to="/seeker/dashboard" className="hover:text-indigo-400 transition">Dashboard</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm uppercase font-semibold text-gray-300 mb-3 tracking-wide">For Employers</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/employer/register" className="hover:text-emerald-400 transition">Register</Link></li>
              <li><Link to="/employer/login" className="hover:text-emerald-400 transition">Login</Link></li>
              <li><Link to="/employer/dashboard" className="hover:text-emerald-400 transition">Dashboard</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm uppercase font-semibold text-gray-300 mb-3 tracking-wide">Connect</h4>
            <div className="flex gap-4 text-gray-400 text-lg">
              <a href="#" className="hover:text-indigo-400 transition"><i className="fab fa-github"></i></a>
              <a href="#" className="hover:text-blue-400 transition"><i className="fab fa-linkedin"></i></a>
              <a href="#" className="hover:text-rose-400 transition"><i className="fab fa-instagram"></i></a>
              <a href="#" className="hover:text-sky-400 transition"><i className="fab fa-twitter"></i></a>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-800 my-6"></div>

        {/* Bottom Section */}
        <div className="flex flex-col md:flex-row justify-between items-center text-sm text-gray-500">
          <p>© {new Date().getFullYear()} <span className="text-gray-300 font-medium">JobPortal</span>. All rights reserved.</p>
          <p className="mt-3 md:mt-0">
            Built with <span className="text-indigo-400">React</span> & <span className="text-emerald-400">Django</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
