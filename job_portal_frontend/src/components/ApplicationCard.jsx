import React from "react";

export default function ApplicationCard({ application, onAccept, onReject, showActions = false }) {
  const formattedDate = new Date(application.applied_at).toLocaleString();

  return (
    <div className="p-5 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 border border-gray-700 rounded-2xl shadow-md hover:shadow-xl transition-all duration-300">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h3 className="text-lg font-semibold text-white mb-1">
            {application.job?.title || "Untitled Job"}
          </h3>
          <p className="text-sm text-gray-400">
            Applicant:{" "}
            <span className="text-emerald-400 font-medium">
              {application.applicant?.user?.username || "Anonymous"}
            </span>
          </p>
          {application.cover_letter && (
            <p className="mt-3 text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">
              {application.cover_letter}
            </p>
          )}
        </div>

        <div className="text-sm text-gray-400 whitespace-nowrap">
          <span className="inline-flex items-center gap-1 text-gray-500">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-4 h-4 text-indigo-400"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.6}
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2v-7H3v7a2 2 0 002 2z" />
            </svg>
            {formattedDate}
          </span>
        </div>
      </div>

      {/* Accept / Reject buttons for Employer Dashboard */}
      {showActions && (
        <div className="flex justify-end gap-3 mt-5">
          <button
            onClick={() => onAccept(application.id)}
            className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-all"
          >
            Accept
          </button>
          <button
            onClick={() => onReject(application.id)}
            className="px-4 py-1.5 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-all"
          >
            Reject
          </button>
        </div>
      )}
    </div>
  );
}
