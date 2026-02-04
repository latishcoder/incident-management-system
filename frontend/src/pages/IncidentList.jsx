import { useEffect, useState } from "react";
import { fetchIncidents } from "../api/incident.api";
import IncidentDetail from "./IncidentDetail";
import CreateIncident from "./CreateIncident";
import toast from "react-hot-toast";

function IncidentList() {
  const [incidents, setIncidents] = useState([]);
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const LIMIT = 5;

  // 🔹 Badge styles
  const severityStyle = {
    P0: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200",
    P1: "bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-200",
    P2: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-200",
    P3: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200",
  };

  const statusStyle = {
    OPEN: "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200",
    INVESTIGATING: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200",
    RESOLVED: "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-200",
    CLOSED: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200",
  };

  // 🔥 Centralized loader
  const loadIncidents = async () => {
    setLoading(true);
    try {
      const data = await fetchIncidents({ page, limit: LIMIT });
      setIncidents(data.incidents);
      setTotal(data.total);
      setSelectedIncident(null);
    } catch {
      toast.error("Session expired. Please login again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadIncidents();
  }, [page]);

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 shadow rounded p-6 mx-6 mb-6
                      text-gray-800 dark:text-gray-100">
        Loading incidents...
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 shadow rounded p-6 mx-6 mb-6
                    text-gray-800 dark:text-gray-100">

      <h2 className="text-xl font-bold mb-4">Incidents</h2>

      {/* ✅ Create Incident */}
      <CreateIncident
        onCreated={() => {
          toast.success("Incident created successfully");
          loadIncidents();
        }}
      />

      {/* Incident Table */}
      <table className="w-full border border-gray-200 dark:border-gray-700 mb-4">
        <thead className="bg-gray-100 dark:bg-gray-700">
          <tr>
            <th className="border p-3 text-left">Title</th>
            <th className="border p-3 text-center">Severity</th>
            <th className="border p-3 text-center">Status</th>
          </tr>
        </thead>

        <tbody>
          {incidents.length === 0 && (
            <tr>
              <td colSpan="3" className="text-center p-4 text-gray-500">
                No incidents found
              </td>
            </tr>
          )}

          {incidents.map((inc) => {
            const isClosed = inc.status === "CLOSED";

            return (
              <tr
                key={inc._id}
                onClick={() => !isClosed && setSelectedIncident(inc)}
                className={`border
                  ${
                    isClosed
                      ? "opacity-60 cursor-not-allowed"
                      : "cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700"
                  }`}
              >
                <td className="p-3">{inc.title}</td>

                <td className="p-3 text-center">
                  <span className={`px-2 py-1 rounded text-sm ${severityStyle[inc.severity]}`}>
                    {inc.severity}
                  </span>
                </td>

                <td className="p-3 text-center">
                  <span className={`px-2 py-1 rounded text-sm ${statusStyle[inc.status]}`}>
                    {inc.status}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Pagination */}
      <div className="flex justify-between items-center text-sm text-gray-600 dark:text-gray-400">
        <button
          disabled={page === 1}
          onClick={() => setPage(p => p - 1)}
          className="px-4 py-2 border rounded disabled:opacity-50"
        >
          Previous
        </button>

        <span>
          Page {page} of {Math.max(1, Math.ceil(total / LIMIT))}
        </span>

        <button
          disabled={page * LIMIT >= total}
          onClick={() => setPage(p => p + 1)}
          className="px-4 py-2 border rounded disabled:opacity-50"
        >
          Next
        </button>
      </div>

      {/* Incident Detail */}
      {selectedIncident && (
        <IncidentDetail incident={selectedIncident} />
      )}
    </div>
  );
}

export default IncidentList;
