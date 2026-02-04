import { useEffect, useState } from "react";
import {
  fetchIncidentLogs,
  updateIncidentStatus,
} from "../api/incident.api";
import toast from "react-hot-toast";

function IncidentDetail({ incident }) {
  const [logs, setLogs] = useState([]);
  const [status, setStatus] = useState(incident.status);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);

  // Prevent same-status update
  const isSameStatus = status === incident.status;

  const loadLogs = () => {
    fetchIncidentLogs(incident._id)
      .then((data) => setLogs(data.logs))
      .catch(() => toast.error("Failed to load incident logs"));
  };

  useEffect(() => {
    setStatus(incident.status); // sync when new incident selected
    setComment("");
    loadLogs();
  }, [incident._id]);

  const handleStatusUpdate = async () => {
    if (isSameStatus) return;

    if (status === "RESOLVED" && !comment.trim()) {
      toast.error("Resolution summary is required");
      return;
    }

    setLoading(true);
    try {
      const payload =
        status === "RESOLVED"
          ? { status, resolutionSummary: comment }
          : { status, comment };

      await updateIncidentStatus(incident._id, payload);

      toast.success("Status updated successfully");
      setComment("");
      loadLogs();
    } catch (err) {
      toast.error("Failed to update status");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="mt-6 bg-gray-50 dark:bg-gray-900
                 border border-gray-200 dark:border-gray-700
                 rounded p-6 text-gray-800 dark:text-gray-100"
    >
      {/* Header */}
      <h3 className="text-lg font-bold mb-1">
        {incident.title}
      </h3>
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
        {incident.description}
      </p>

      {/* Status Update */}
      <div className="flex gap-3 items-center mb-2">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="border p-2 rounded
                     bg-white dark:bg-gray-800
                     border-gray-300 dark:border-gray-600"
        >
          <option value="OPEN">OPEN</option>
          <option value="INVESTIGATING">INVESTIGATING</option>
          <option value="RESOLVED">RESOLVED</option>
          <option value="CLOSED">CLOSED</option>
        </select>

        <input
          type="text"
          placeholder={
            status === "RESOLVED"
              ? "Resolution summary (required)"
              : "Comment (optional)"
          }
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="border p-2 rounded flex-1
                     bg-white dark:bg-gray-800
                     border-gray-300 dark:border-gray-600
                     text-gray-800 dark:text-gray-100"
        />

        <button
          onClick={handleStatusUpdate}
          disabled={loading || isSameStatus}
          className="bg-blue-600 hover:bg-blue-700
                     text-white px-4 py-2 rounded
                     disabled:opacity-50"
        >
          {loading ? "Updating..." : "Update"}
        </button>
      </div>

      {/* Same-status hint */}
      {isSameStatus && (
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
          Select a different status to update
        </p>
      )}

      {/* Timeline */}
      <h4 className="font-semibold mb-2">Timeline</h4>

      <ul className="space-y-3">
        {logs.length === 0 && (
          <li className="text-sm text-gray-500 dark:text-gray-400">
            No activity yet
          </li>
        )}

        {logs.map((log) => (
          <li
            key={log._id}
            className="bg-white dark:bg-gray-800
                       border border-gray-200 dark:border-gray-700
                       rounded p-3"
          >
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {new Date(log.createdAt).toLocaleString()}
            </p>

            <p className="font-medium">{log.action}</p>

            {log.comment && (
              <p className="text-gray-700 dark:text-gray-300">
                💬 {log.comment}
              </p>
            )}

            <p className="text-xs text-gray-400">
              By {log.performedBy?.name}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default IncidentDetail;
