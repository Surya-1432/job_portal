import React, { useState } from "react";

export default function JobCard({ job, onApply }) {
  const [cover, setCover] = useState("");

  return (
    <div className="p-6 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 border border-gray-700 rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 flex flex-col md:flex-row justify-between gap-5">
      {/* Job Info */}
      <div className="flex-1">
        <h3 className="text-xl font-semibold text-white mb-1">
          {job.title || "Untitled Job"}
        </h3>
        <p className="text-sm text-gray-400 mb-2">
          {job.location || "Remote"} • {job.job_type || "N/A"}
        </p>
        <p className="text-gray-300 text-sm leading-relaxed">
          {job.description?.slice(0, 160) || "No description available"}...
        </p>
      </div>

      {/* Apply Section */}
      <div className="flex flex-col w-full md:w-72">
        <textarea
          value={cover}
          onChange={(e) => setCover(e.target.value)}
          placeholder="Write a short cover letter..."
          className="bg-gray-800 text-gray-200 border border-gray-600 focus:border-indigo-500 focus:ring focus:ring-indigo-400/30 p-2.5 rounded-lg resize-none text-sm mb-3 h-24 transition-all"
        />
        <button
          onClick={() => {
            if (cover.trim()) {
              onApply(job.id, cover);
              setCover("");
            } else {
              alert("Please write a short cover letter before applying.");
            }
          }}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 rounded-lg transition-all duration-200"
        >
          Apply Now
        </button>
      </div>
    </div>
  );
}
