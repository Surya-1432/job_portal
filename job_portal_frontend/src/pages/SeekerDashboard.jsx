import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import toast, { Toaster } from "react-hot-toast";

export default function SeekerDashboard() {
  const [user, setUser] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [applyingJobId, setApplyingJobId] = useState(null);
  const [selectedJob, setSelectedJob] = useState(null);
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, [navigate]);

  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        setRefreshing(true);
        const appsRes = await api.get("/applications/");
        setApplications(appsRes.data);
        console.log("🔄 Applications refreshed:", appsRes.data.length);
        setTimeout(() => setRefreshing(false), 500); // Show indicator briefly
      } catch (err) {
        console.error("Error refreshing applications:", err);
        setRefreshing(false);
      }
    }, 3000); // Check every 3 seconds for faster updates
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    const access = localStorage.getItem("access");
    if (!access) {
      navigate("/seeker/login");
      return;
    }

    try {
      const userRes = await api.get("/users/me/");
      setUser(userRes.data);

      const [jobsRes, appsRes] = await Promise.all([
        api.get("/jobs/"),
        api.get("/applications/"),
      ]);

      setJobs(jobsRes.data);
      setApplications(appsRes.data);
    } catch (err) {
      console.error("❌ Error fetching data:", err);
      localStorage.clear();
      navigate("/seeker/login");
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
    setTimeout(() => navigate("/seeker/login"), 1000);
  };

  const handleApply = async (jobId) => {
    const alreadyApplied = applications.some(
      (app) => app.job.id === jobId && app.applicant.user.id === user.id
    );

    if (alreadyApplied) {
      toast.error("⚠️ You have already applied for this job.");
      return;
    }

    setApplyingJobId(jobId);
    try {
      await api.post(`/jobs/${jobId}/apply/`);
      toast.success("✅ Successfully applied to this job!");

      // Immediately refresh applications
      await fetchApplications();
    } catch (err) {
      console.error("❌ Apply error:", err);
      toast.error(err.response?.data?.error || "Failed to apply. Try again later.");
    } finally {
      setApplyingJobId(null);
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

  const formatStatus = (status) => {
    switch (status) {
      case "accepted":
        return "✅ Accepted";
      case "rejected":
        return "❌ Rejected";
      default:
        return "⏳ Pending";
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
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-emerald-50 to-teal-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-xl text-gray-700 font-semibold bg-blue-500 text-white px-4 py-2 rounded-lg shadow-md">
  Loading dashboard...
</p>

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

  const myApplications = applications.filter(
    (app) => app.applicant.user.id === user.id
  );

  const filteredApplications =
    filterStatus === "all"
      ? myApplications
      : myApplications.filter((app) => app.status === filterStatus);

  const filteredJobs = jobs.filter((job) =>
    job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    job.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (job.company_name && job.company_name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const pendingCount = myApplications.filter((a) => a.status === "pending").length;
  const acceptedCount = myApplications.filter((a) => a.status === "accepted").length;
  const rejectedCount = myApplications.filter((a) => a.status === "rejected").length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      <Toaster position="top-right" toastOptions={{
        success: { duration: 3000, style: { background: '#10b981', color: '#fff' }},
        error: { duration: 4000, style: { background: '#ef4444', color: '#fff' }}
      }} />

      {/* Navbar */}
      <nav className="bg-white shadow-lg sticky top-0 z-50 border-b-2 border-emerald-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-gray-900">
                JobPortal! Seeker Dashboard
              </h1>
              {refreshing && (
                <div className="flex items-center gap-2 text-emerald-600 text-sm">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span className="font-medium text-gray-900">Updating...</span>
                </div>
              )}
            </div>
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
        <div className="bg-white shadow-xl rounded-2xl p-6 mb-8 border-2 border-emerald-200">
          <h2 className="text-3xl font-bold text-gray-900 mb-3">
            Welcome, <span className="text-emerald-600">{user.username}</span> 👋
          </h2>
          <p className="text-gray-600 text-lg mb-4">
            Explore jobs and track your application status in real-time.
          </p>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-emerald-50 rounded-lg p-3">
              <p className="text-sm text-gray-600 font-medium">Email</p>
              <p className="text-gray-900 font-semibold">{user.email}</p>
            </div>
            <div className="bg-teal-50 rounded-lg p-3">
              <p className="text-sm text-gray-600 font-medium">Role</p>
              <p className="text-gray-900 font-semibold">Job Seeker</p>
            </div>
            <div className="bg-cyan-50 rounded-lg p-3">
              <p className="text-sm text-gray-600 font-medium">User ID</p>
              <p className="text-gray-900 font-semibold">{user.id}</p>
            </div>
          </div>

          {/* Application Summary */}
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-4 text-white text-center shadow-lg">
              <p className="text-3xl text-gray-900 font-bold">{myApplications.length}</p>
              <p className="text-sm text-gray-900 mt-1">Total Applications</p>
            </div>
            <div className="bg-gradient-to-br from-yellow-500 to-orange-500 rounded-xl p-4 text-black text-center shadow-lg">
              <p className="text-3xl text-gray-900 font-bold">{pendingCount}</p>
              <p className="text-sm text-gray-900 mt-1">Pending</p>
            </div>
            <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl p-4 text-white text-center shadow-lg">
              <p className="text-3xl text-gray-900 font-bold">{acceptedCount}</p>
              <p className="text-sm text-gray-900 mt-1">Accepted</p>
            </div>
            <div className="bg-gradient-to-br from-red-500 to-rose-600 rounded-xl p-4 text-white text-center shadow-lg">
              <p className="text-3xl text-gray-900 font-bold">{rejectedCount}</p>
              <p className="text-sm text-gray-900 mt-1">Rejected</p>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="mb-8">
          <div className="relative">
            <input
              type="text"
              placeholder="🔍 Search jobs by title, description, or company..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full border-2 border-emerald-300 rounded-xl p-4 pl-12 focus:border-emerald-500 focus:outline-none shadow-md text-gray-700 font-medium"
            />
            <svg className="absolute left-4 top-4 w-6 h-6 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        {/* Available Jobs */}
        <section className="mb-12">
          <h3 className="text-3xl font-bold text-white-900 mb-6 flex items-center">
            💼 Available Jobs ({filteredJobs.length})
          </h3>

          {filteredJobs.length === 0 ? (
            <div className="bg-white shadow-lg rounded-2xl p-12 text-center border-2 border-dashed border-gray-300">
              <svg className="w-24 h-24 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <p className="text-gray-600 text-lg">
                {searchTerm ? "No jobs match your search." : "No jobs available right now."}
              </p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredJobs.map((job) => {
                const userApplication = myApplications.find(
                  (app) => app.job.id === job.id
                );

                return (
                  <div
                    key={job.id}
                    className="bg-white border-2 border-gray-200 rounded-2xl shadow-md hover:shadow-2xl transition-all p-6 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex justify-between items-start mb-3">
                        <h4 className="text-xl font-bold text-gray-900">
                          {job.title}
                        </h4>
                        <span className="text-xs bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full font-semibold">
                          {getJobTypeLabel(job.job_type)}
                        </span>
                      </div>
                      <p className="text-gray-600 text-sm mb-3 font-medium">
                        {job.company_name || "Unknown Company"}
                      </p>
                      <p className="text-gray-700 mb-3 line-clamp-2">
                        {job.description}
                      </p>
                      <p className="text-gray-500 text-sm mb-3">
                        📍 {job.location || "Not specified"}
                      </p>
                      <button
                        onClick={() => setSelectedJob(job)}
                        className="text-emerald-600 text-sm font-semibold hover:text-emerald-700 hover:underline"
                      >
                        View Details →
                      </button>
                    </div>

                    {userApplication ? (
                      <div className="mt-4">
                        <span
                          className={`inline-block px-4 py-2 text-sm rounded-xl font-bold ${getStatusStyle(
                            userApplication.status
                          )}`}
                        >
                          {formatStatus(userApplication.status)}
                        </span>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleApply(job.id)}
                        disabled={applyingJobId === job.id}
                        className={`mt-4 py-3 rounded-xl font-semibold transition-all shadow-md ${
                          applyingJobId === job.id
                            ? "bg-emerald-400 text-white cursor-not-allowed animate-pulse"
                            : "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white"
                        }`}
                      >
                        {applyingJobId === job.id ? "Applying..." : "Apply Now"}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* My Applications */}
        <section>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
            <h3 className="text-3xl font-bold text-white-900  flex items-center">
              📄 My Applications ({filteredApplications.length})
            </h3>
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => setFilterStatus("all")}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                  filterStatus === "all"
                    ? "bg-emerald-600 text-white shadow-lg"
                    : "bg-white text-gray-700 border-2 border-gray-200 hover:border-emerald-300"
                }`}
              >
                All ({myApplications.length})
              </button>
              <button
                onClick={() => setFilterStatus("pending")}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                  filterStatus === "pending"
                    ? "bg-yellow-600 text-white shadow-lg"
                    : "bg-white text-gray-700 border-2 border-gray-200 hover:border-yellow-300"
                }`}
              >
                Pending ({pendingCount})
              </button>
              <button
                onClick={() => setFilterStatus("accepted")}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                  filterStatus === "accepted"
                    ? "bg-green-600 text-white shadow-lg"
                    : "bg-white text-gray-700 border-2 border-gray-200 hover:border-green-300"
                }`}
              >
                Accepted ({acceptedCount})
              </button>
              <button
                onClick={() => setFilterStatus("rejected")}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                  filterStatus === "rejected"
                    ? "bg-red-600 text-white shadow-lg"
                    : "bg-white text-gray-700 border-2 border-gray-200 hover:border-red-300"
                }`}
              >
                Rejected ({rejectedCount})
              </button>
            </div>
          </div>

          {filteredApplications.length === 0 ? (
            <div className="bg-white shadow-lg rounded-2xl p-12 text-center border-2 border-dashed border-gray-300">
              <svg className="w-24 h-24 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p className="text-gray-600 text-lg">
                {filterStatus === "all"
                  ? "You haven't applied for any jobs yet."
                  : `No ${filterStatus} applications.`}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredApplications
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
                            <span className="font-semibold">Company:</span>{" "}
                            <span className="text-emerald-600 font-semibold">
                              {app.job.company_name || "Unknown"}
                            </span>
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
                            <p className="text-gray-600 text-sm line-clamp-2">{app.cover_letter}</p>
                          </div>
                        )}
                      </div>
                      <div className="flex items-center">
                        <span
                          className={`px-5 py-2 text-sm rounded-xl font-bold whitespace-nowrap ${getStatusStyle(
                            app.status
                          )}`}
                        >
                          {formatStatus(app.status)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </section>
      </main>

      {/* Job Details Modal */}
      {selectedJob && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm"
          onClick={() => setSelectedJob(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="text-3xl font-bold text-gray-900 mb-2">
                  {selectedJob.title}
                </h3>
                <p className="text-gray-600 text-lg font-medium">{selectedJob.company_name}</p>
              </div>
              <button
                onClick={() => setSelectedJob(null)}
                className="text-gray-500 hover:text-gray-700 text-3xl font-bold transition-all"
              >
                ×
              </button>
            </div>

            <div className="space-y-5">
              <div>
                <h4 className="font-bold text-gray-800 mb-2 text-lg">Job Type</h4>
                <span className="bg-emerald-100 text-emerald-700 px-4 py-2 rounded-lg text-sm font-semibold">
                  {getJobTypeLabel(selectedJob.job_type)}
                </span>
              </div>

              <div>
                <h4 className="font-bold text-gray-800 mb-2 text-lg">Location</h4>
                <p className="text-gray-700 font-medium">
                  📍 {selectedJob.location || "Not specified"}
                </p>
              </div>

              <div>
                <h4 className="font-bold text-gray-800 mb-2 text-lg">Description</h4>
                <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                  {selectedJob.description}
                </p>
              </div>

              {selectedJob.requirements && (
                <div>
                  <h4 className="font-bold text-gray-800 mb-2 text-lg">Requirements</h4>
                  <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                    {selectedJob.requirements}
                  </p>
                </div>
              )}

              <div className="pt-6 border-t-2 border-gray-200">
                {myApplications.find((app) => app.job.id === selectedJob.id) ? (
                  <div className="text-center">
                    <span
                      className={`inline-block px-8 py-3 text-base rounded-xl font-bold ${getStatusStyle(
                        myApplications.find((app) => app.job.id === selectedJob.id).status
                      )}`}
                    >
                      {formatStatus(
                        myApplications.find((app) => app.job.id === selectedJob.id).status
                      )}
                    </span>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      handleApply(selectedJob.id);
                      setSelectedJob(null);
                    }}
                    disabled={applyingJobId === selectedJob.id}
                    className={`w-full py-4 rounded-xl font-bold text-lg transition-all shadow-lg ${
                      applyingJobId === selectedJob.id
                        ? "bg-emerald-400 text-white cursor-not-allowed"
                        : "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white"
                    }`}
                  >
                    {applyingJobId === selectedJob.id ? "Applying..." : "Apply Now"}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}