import { useState } from "react";
import { createIncident } from "../api/incident.api";

function CreateIncident({ onCreated }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState("P2");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await createIncident({ title, description, severity });
      setTitle("");
      setDescription("");
      setSeverity("P2");
      onCreated(); // 🔁 refresh incident list
    } catch {
      alert("Failed to create incident");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 shadow rounded p-6 mb-6">
      <h3 className="text-lg font-bold mb-4 text-gray-800 dark:text-gray-100">
        Create Incident
      </h3>

      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          className="w-full p-2 border rounded dark:bg-gray-700"
          placeholder="Incident title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <textarea
          className="w-full p-2 border rounded dark:bg-gray-700"
          placeholder="Description"
          rows="3"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />

        <select
          className="w-full p-2 border rounded dark:bg-gray-700"
          value={severity}
          onChange={(e) => setSeverity(e.target.value)}
        >
          <option value="P0">P0 – Critical</option>
          <option value="P1">P1 – High</option>
          <option value="P2">P2 – Medium</option>
          <option value="P3">P3 – Low</option>
        </select>

        <button
          disabled={loading}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          {loading ? "Creating..." : "Create Incident"}
        </button>
      </form>
    </div>
  );
}

export default CreateIncident;
