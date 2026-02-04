import { useEffect, useState } from "react";
import { fetchDashboardMetrics } from "../api/dashboard.api";
import { logout } from "../utils/auth";
import ThemeToggle from "../components/ThemeToggle";
import toast from "react-hot-toast";

function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchDashboardMetrics()
      .then(setData)
      .catch(() => {
        setError("Session expired. Please login again.");
        toast.error("Session expired");
      })
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully");
    setTimeout(() => window.location.reload(), 500);
  };

  if (loading) {
    return (
      <div className="p-6 text-gray-600 dark:text-gray-400">
        Loading dashboard...
      </div>
    );
  }

  if (error) {
    return (
      <div
        className="p-6 mx-6 mt-6 rounded shadow
                   bg-white dark:bg-gray-800
                   text-gray-800 dark:text-gray-100"
      >
        <p className="text-red-500 mb-4">{error}</p>
        <button
          onClick={handleLogout}
          className="bg-red-500 hover:bg-red-600
                     text-white px-4 py-2 rounded"
        >
          Go to Login
        </button>
      </div>
    );
  }

  return (
    <div
      className="mx-6 mb-6 p-6 rounded shadow
                 bg-white dark:bg-gray-800
                 text-gray-800 dark:text-gray-100"
    >
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Dashboard</h1>

        <div className="flex gap-3">
          <ThemeToggle />
          <button
            onClick={handleLogout}
            className="bg-red-500 hover:bg-red-600
                       text-white px-4 py-2 rounded"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        <Card title="Active Incidents" value={data.totalOpen ?? 0} />

        {(data.bySeverity || []).map((s) => (
          <Card
            key={s._id}
            title={`${s._id} Incidents`}
            value={s.count}
          />
        ))}
      </div>
    </div>
  );
}

function Card({ title, value }) {
  return (
    <div
      className="rounded p-4 border
                 bg-gray-50 dark:bg-gray-900
                 border-gray-200 dark:border-gray-700"
    >
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
        {title}
      </p>
      <p className="text-3xl font-semibold">
        {value}
      </p>
    </div>
  );
}

export default Dashboard;
