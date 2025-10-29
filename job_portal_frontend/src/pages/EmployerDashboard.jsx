import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import toast, { Toaster } from "react-hot-toast";

export default function EmployerDashboard() {
  const [user, setUser] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showJobForm, setShowJobForm] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [newJob, setNewJob] = useState({
    title: "",
    description: "",
    location: "",
    job_type: "FT",
    requirements: "",
  });
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, [navigate]);

  useEffect(() => {
    const interval = setInterval(fetchApplications, 5000); // Check every 5 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    const access = localStorage.getItem("access");
    if (!access) {
      navigate("/employer/login");
      return;
    }

    try {
      const userRes = await api.get("/users/me/");
      setUser(userRes.data);

      const [jobsRes, appsRes] = await Promise.all([
        api.get("/jobs/"),
        api.get("/applications/"),
      ]);

      const myJobs = jobsRes.data.filter(
        (job) => job.employer.user.id === userRes.data.id
      );

      setJobs(myJobs);
      setApplications(appsRes.data);
    } catch (err) {
      console.error("❌ Error fetching data:", err);
      localStorage.clear();
      navigate("/employer/login");
    } finally {
      setLoading(false);
    }
  };

  const fetchApplications = async () => {
    try {
      const appsRes = await api.get("/applications/");
      setApplications(appsRes.data);
    } catch (err) {
      console.error("Error refreshing applications:", err);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    toast.success("Logged out successfully!");
    setTimeout(() => navigate("/employer/login"), 1000);
  };

  const handleCreateJob = async (e) => {
    e.preventDefault();
    try {
      const response = await api.post("/jobs/", newJob);
      toast.success("✅ Job posted successfully!");
      setJobs([response.data, ...jobs]);
      setShowJobForm(false);
      resetJobForm();
    } catch (err) {
      console.error("❌ Error creating job:", err);
      toast.error("Failed to create job. Try again.");
    }
  };

  const handleUpdateJob = async (e) => {
    e.preventDefault();
    try {
      const response = await api.put(`/jobs/${editingJob.id}/`, newJob);
      toast.success("✅ Job updated successfully!");
      setJobs(jobs.map((j) => (j.id === editingJob.id ? response.data : j)));
      setEditingJob(null);
      setShowJobForm(false);
      resetJobForm();
    } catch (err) {
      console.error("❌ Error updating job:", err);
      toast.error("Failed to update job. Try again.");
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm("Are you sure you want to delete this job?")) return;

    try {
      await api.delete(`/jobs/${jobId}/`);
      toast.success("✅ Job deleted successfully!");
      setJobs(jobs.filter((j) => j.id !== jobId));
    } catch (err) {
      console.error("❌ Error deleting job:", err);
      toast.error("Failed to delete job.");
    }
  };

  const startEditJob = (job) => {
    setEditingJob(job);
    setNewJob({
      title: job.title,
      description: job.description,
      location: job.location,
      job_type: job.job_type,
      requirements: job.requirements,
    });
    setShowJobForm(true);
  };

  const resetJobForm = () => {
    setNewJob({
      title: "",
      description: "",
      location: "",
      job_type: "FT",
      requirements: "",
    });
    setEditingJob(null);
  };

  const handleStatusUpdate = async (applicationId, newStatus) => {
    try {
      const response = await api.patch(`/applications/${applicationId}/`, { status: newStatus });
      toast.success(`✅ Application ${newStatus}!`);

      // Update local state immediately
      setApplications((prev) =>
        prev.map((app) =>
          app.id === applicationId ? { ...app, status: newStatus } : app
        )
      );

      // Also fetch fresh data from server
      await fetchApplications();
    } catch (err) {
      console.error("❌ Error updating status:", err);
      toast.error("Failed to update status.");
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "accepted":
        return "bg-green-100 text-green-800 border-2 border-green-400";
      case "rejected":
        return "bg-red-100 text-red-800 border-2 border-red-400";
      default:
        return "bg-yellow-100 text-yellow-800 border-2 border-yellow-400";
    }
  };

  const getJobTypeLabel = (type) => {
    const types = {
      FT: "Full-Time",
      PT: "Part-Time",
      CT: "Contract",
      IN: "Internship",
      RM: "Remote",
    };
    return types[type] || type;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <p className="text-xl text-gray-700 font-semibold">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <p className="text-xl text-gray-700">No user data found.</p>
      </div>
    );
  }

  const pendingApps = applications.filter((a) => a.status === "pending");
  const acceptedApps = applications.filter((a) => a.status === "accepted");
  const rejectedApps = applications.filter((a) => a.status === "rejected");

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <Toaster position="top-right" toastOptions={{
        success: { duration: 3000, style: { background: '#10b981', color: '#fff' }},
        error: { duration: 4000, style: { background: '#ef4444', color: '#fff' }}
      }} />

      {/* Navbar */}
      <nav className="bg-white shadow-lg sticky top-0 z-50 border-b-2 border-blue-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-gray-900">
              JobPortal! Employer Dashboard
            </h1>
            <button
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 text-white px-5 py-2 rounded-lg font-medium transition-all shadow-md hover:shadow-lg"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* User Info Card */}
        <div className="bg-white shadow-xl rounded-2xl p-6 mb-8 border-2 border-blue-200">
          <h2 className="text-3xl font-bold text-gray-900 mb-3">
            Welcome, <span className="text-blue-600">{user.username}</span> 👋
          </h2>
          <p className="text-gray-600 text-lg mb-4">
            Manage your job postings and review applications.
          </p>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-blue-50 rounded-lg p-3">
              <p className="text-sm text-gray-600 font-medium">Email</p>
              <p className="text-gray-900 font-semibold">{user.email || "Not provided"}</p>
            </div>
            <div className="bg-indigo-50 rounded-lg p-3">
              <p className="text-sm text-gray-600 font-medium">Role</p>
              <p className="text-gray-900 font-semibold">Employer</p>
            </div>
            <div className="bg-purple-50 rounded-lg p-3">
              <p className="text-sm text-gray-600 font-medium">User ID</p>
              <p className="text-gray-900 font-semibold">{user.id}</p>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 shadow-lg text-white">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-gray-900 text-sm font-medium mb-1">Posted Jobs</p>
                <p className="text-4xl text-gray-900 font-bold">{jobs.length}</p>
              </div>
              <div className="bg-white/20 p-3 rounded-lg">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-yellow-500 to-orange-500 rounded-2xl p-6 shadow-lg text-white">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-gray-900 text-sm font-medium mb-1">Total Applications</p>
                <p className="text-4xl text-gray-900 font-bold">{applications.length}</p>
              </div>
              <div className="bg-white/20 p-3 rounded-lg">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-gray-500 to-white-500 rounded-2xl p-6 shadow-lg text-white">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-gray-900 text-sm font-medium mb-1">Pending Review</p>
                <p className="text-4xl text-gray-900 font-bold">{pendingApps.length}</p>
              </div>
              <div className="bg-gray/20 p-3 rounded-lg">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-6 shadow-lg text-white">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-gray-900 text-sm font-medium mb-1">Accepted</p>
                <p className="text-4xl text-gray-900 font-bold">{acceptedApps.length}</p>
              </div>
              <div className="bg-white/20 p-3 rounded-lg">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Post Job Button */}
        <div className="mb-6 flex gap-3">
          <button
            onClick={() => {
              if (showJobForm && !editingJob) {
                setShowJobForm(false);
                resetJobForm();
              } else {
                resetJobForm();
                setShowJobForm(true);
              }
            }}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6 py-3 rounded-xl font-semibold transition-all shadow-lg hover:shadow-xl"
          >
            {showJobForm && !editingJob ? "✕ Cancel" : "+ Post New Job"}
          </button>
        </div>

        {/* Job Form */}
        {showJobForm && (
          <div className="bg-white shadow-2xl rounded-2xl p-8 mb-8 border-2 border-blue-200">
            <h3 className="text-2xl font-bold mb-6 text-blue-600">
              {editingJob ? "✏️ Edit Job" : "➕ Post a New Job"}
            </h3>
            <form
              onSubmit={editingJob ? handleUpdateJob : handleCreateJob}
              className="space-y-5"
            >
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Job Title *</label>
                <input
                  type="text"
                  placeholder="e.g., Senior Frontend Developer"
                  value={newJob.title}
                  onChange={(e) =>
                    setNewJob({ ...newJob, title: e.target.value })
                  }
                  className="w-full border-2 border-gray-300 rounded-xl p-3 focus:border-blue-500 focus:outline-none transition-all"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Job Description *</label>
                <textarea
                  placeholder="Describe the role, responsibilities, and what you're looking for..."
                  value={newJob.description}
                  onChange={(e) =>
                    setNewJob({ ...newJob, description: e.target.value })
                  }
                  className="w-full border-2 border-gray-300 rounded-xl p-3 h-32 focus:border-blue-500 focus:outline-none transition-all"
                  required
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-700 font-semibold mb-2">Location</label>
                  <input
                    type="text"
                    placeholder="e.g., New York, Remote"
                    value={newJob.location}
                    onChange={(e) =>
                      setNewJob({ ...newJob, location: e.target.value })
                    }
                    className="w-full border-2 border-gray-300 rounded-xl p-3 focus:border-blue-500 focus:outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-semibold mb-2">Job Type</label>
                  <select
                    value={newJob.job_type}
                    onChange={(e) =>
                      setNewJob({ ...newJob, job_type: e.target.value })
                    }
                    className="w-full border-2 border-gray-300 rounded-xl p-3 focus:border-blue-500 focus:outline-none transition-all"
                  >
                    <option value="FT">Full-Time</option>
                    <option value="PT">Part-Time</option>
                    <option value="CT">Contract</option>
                    <option value="IN">Internship</option>
                    <option value="RM">Remote</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Requirements (optional)</label>
                <textarea
                  placeholder="List required skills, experience, qualifications..."
                  value={newJob.requirements}
                  onChange={(e) =>
                    setNewJob({ ...newJob, requirements: e.target.value })
                  }
                  className="w-full border-2 border-gray-300 rounded-xl p-3 h-24 focus:border-blue-500 focus:outline-none transition-all"
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6 py-3 rounded-xl font-semibold shadow-lg transition-all"
                >
                  {editingJob ? "💾 Update Job" : "📝 Post Job"}
                </button>
                {editingJob && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingJob(null);
                      setShowJobForm(false);
                      resetJobForm();
                    }}
                    className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-3 rounded-xl font-semibold transition-all"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        )}

        {/* My Jobs */}
        <section className="mb-12">
          <h3 className="text-3xl font-bold text-gray-900 mb-6 flex items-center">
            💼 My Posted Jobs
          </h3>

          {jobs.length === 0 ? (
            <div className="bg-white shadow-lg rounded-2xl p-12 text-center border-2 border-dashed border-gray-300">
              <svg className="w-24 h-24 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              <p className="text-gray-600 text-lg">No jobs posted yet. Click "Post New Job" to get started!</p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {jobs.map((job) => {
                const jobApps = applications.filter((app) => app.job.id === job.id);
                return (
                  <div
                    key={job.id}
                    className="bg-white border-2 border-gray-200 rounded-2xl shadow-md hover:shadow-2xl transition-all p-6 flex flex-col"
                  >
                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-3">
                        <h4 className="text-xl font-bold text-gray-900">
                          {job.title}
                        </h4>
                        <span className="text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded-full font-semibold">
                          {getJobTypeLabel(job.job_type)}
                        </span>
                      </div>
                      <p className="text-gray-600 text-sm mb-3 font-medium">
                        {job.company_name || "Unknown Company"}
                      </p>
                      <p className="text-gray-700 mb-3 line-clamp-2">
                        {job.description}
                      </p>
                      <p className="text-gray-500 text-sm mb-4">
                        📍 {job.location || "Not specified"}
                      </p>
                      <div className="flex gap-4 text-sm text-gray-700 mb-4 pb-4 border-b-2 border-gray-100">
                        <span className="bg-yellow-50 px-3 py-1 rounded-lg font-semibold text-yellow-700">
                          📨 {jobApps.length} Applications
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => startEditJob(job)}
                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg text-sm font-semibold transition-all shadow-md"
                      >
                        ✏️ Edit
                      </button>
                      <button
                        onClick={() => handleDeleteJob(job.id)}
                        className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg text-sm font-semibold transition-all shadow-md"
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Applications */}
        <section>
          <h3 className="text-3xl font-bold text-gray-900 mb-6 flex items-center">
            📄 Applications Received
          </h3>

          {applications.length === 0 ? (
            <div className="bg-white shadow-lg rounded-2xl p-12 text-center border-2 border-dashed border-gray-300">
              <svg className="w-24 h-24 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p className="text-gray-600 text-lg">No applications received yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {applications
                .sort((a, b) => new Date(b.applied_at) - new Date(a.applied_at))
                .map((app) => (
                  <div
                    key={app.id}
                    className="bg-white border-2 border-gray-200 rounded-2xl shadow-md p-6 hover:shadow-xl transition-all"
                  >
                    <div className="flex flex-col lg:flex-row justify-between items-start gap-4">
                      <div className="flex-1">
                        <h4 className="text-xl font-bold text-gray-900 mb-2">
                          {app.job.title}
                        </h4>
                        <div className="space-y-1 mb-3">
                          <p className="text-gray-700">
                            <span className="font-semibold">Applicant:</span>{" "}
                            <span className="text-blue-600 font-semibold">
                              {app.applicant.user.username}
                            </span>
                          </p>
                          <p className="text-gray-600 text-sm">
                            <span className="font-semibold">Email:</span> {app.applicant.user.email}
                          </p>
                          <p className="text-gray-500 text-sm">
                            <span className="font-semibold">Applied:</span>{" "}
                            {new Date(app.applied_at).toLocaleDateString()} at{" "}
                            {new Date(app.applied_at).toLocaleTimeString()}
                          </p>
                        </div>
                        {app.cover_letter && (
                          <div className="bg-gray-50 rounded-lg p-3 mt-3">
                            <p className="text-gray-700 text-sm font-medium mb-1">Cover Letter:</p>
                            <p className="text-gray-600 text-sm">{app.cover_letter}</p>
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-3">
                        <span
                          className={`px-5 py-2 text-sm rounded-xl font-bold ${getStatusStyle(
                            app.status
                          )}`}
                        >
                          {app.status.toUpperCase()}
                        </span>
                        {app.status === "pending" && (
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleStatusUpdate(app.id, "accepted")}
                              className="bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-xl text-sm font-semibold transition-all shadow-md"
                            >
                              ✓ Accept
                            </button>
                            <button
                              onClick={() => handleStatusUpdate(app.id, "rejected")}
                              className="bg-red-600 hover:bg-red-700 text-white px-5 py-2 rounded-xl text-sm font-semibold transition-all shadow-md"
                            >
                              ✕ Reject
                            </button>
                          </div>
                        )}
                        {app.status === "accepted" && (
                          <div className="text-green-600 text-sm font-semibold">
                            ✅ Application Accepted
                          </div>
                        )}
                        {app.status === "rejected" && (
                          <div className="text-red-600 text-sm font-semibold">
                            ❌ Application Rejected
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}