import { getAccessToken } from "../utils/auth";

const API_URL = "http://localhost:5000/api/incidents/dashboard";

export const fetchDashboardMetrics = async () => {
  const res = await fetch(API_URL, {
    headers: {
      Authorization: `Bearer ${getAccessToken()}`,
    },
  });

  if (!res.ok) {
    throw new Error("Failed to load dashboard data");
  }

  return res.json();
};
