import { getAccessToken } from "../utils/auth";

const API_BASE_URL = "http://localhost:5000/api";

/* 🔹 Helper: auth headers */
const authHeaders = () => ({
  Authorization: `Bearer ${getAccessToken()}`,
});

/* 🔹 Helper: JSON + auth headers */
const jsonHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${getAccessToken()}`,
});

/**
 * Fetch incidents list (pagination + filters)
 */
export const fetchIncidents = async ({
  page = 1,
  limit = 10,
  status,
  severity,
} = {}) => {
  const query = new URLSearchParams({
    page,
    limit,
  });

  if (status) query.append("status", status);
  if (severity) query.append("severity", severity);

  const res = await fetch(
    `${API_BASE_URL}/incidents?${query.toString()}`,
    {
      headers: authHeaders(),
    }
  );

  if (!res.ok) {
    throw new Error("Failed to fetch incidents");
  }

  return res.json();
};

/**
 * Fetch incident audit logs (timeline)
 */
export const fetchIncidentLogs = async (incidentId) => {
  const res = await fetch(
    `${API_BASE_URL}/incidents/${incidentId}/logs`,
    {
      headers: authHeaders(),
    }
  );

  if (!res.ok) {
    throw new Error("Failed to fetch incident logs");
  }

  return res.json();
};

/**
 * Update incident status
 */
export const updateIncidentStatus = async (incidentId, payload) => {
  const res = await fetch(
    `${API_BASE_URL}/incidents/${incidentId}/status`,
    {
      method: "PATCH",
      headers: jsonHeaders(),
      body: JSON.stringify(payload),
    }
  );

  if (!res.ok) {
    throw new Error("Failed to update incident status");
  }

  return res.json();
};

/**
 * Create new incident
 */
export const createIncident = async (payload) => {
  const res = await fetch(
    `${API_BASE_URL}/incidents`,
    {
      method: "POST",
      headers: jsonHeaders(),
      body: JSON.stringify(payload),
    }
  );

  if (!res.ok) {
    throw new Error("Failed to create incident");
  }

  return res.json();
};

/**
 * Fetch dashboard metrics
 */
export const fetchDashboardMetrics = async () => {
  const res = await fetch(
    `${API_BASE_URL}/incidents/dashboard`,
    {
      headers: authHeaders(),
    }
  );

  if (!res.ok) {
    throw new Error("Failed to fetch dashboard metrics");
  }

  return res.json();
};
