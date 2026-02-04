import express from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";
import {
  createIncident,
  updateIncidentStatus,
  getIncidentLogs,
  listIncidents,
  dashboardMetrics,
} from "../controllers/incident.controller.js";

const router = express.Router();

/*
|--------------------------------------------------------------------------
| INCIDENT ROUTES
|--------------------------------------------------------------------------
| All routes are protected & role-based
*/

/* 🔹 Dashboard metrics (must be BEFORE :id routes) */
router.get(
  "/dashboard",
  authenticate,
  authorizeRoles("ENGINEER", "MANAGER", "ADMIN"),
  dashboardMetrics
);

/* 🔹 List incidents (pagination + filters) */
router.get(
  "/",
  authenticate,
  authorizeRoles("ENGINEER", "MANAGER", "ADMIN"),
  listIncidents
);

/* 🔹 Create incident */
router.post(
  "/",
  authenticate,
  authorizeRoles("ENGINEER", "ADMIN"),
  createIncident
);

/* 🔹 Update incident status */
router.patch(
  "/:id/status",
  authenticate,
  authorizeRoles("ENGINEER", "MANAGER", "ADMIN"),
  updateIncidentStatus
);

/* 🔹 Incident timeline / audit logs */
router.get(
  "/:id/logs",
  authenticate,
  authorizeRoles("ENGINEER", "MANAGER", "ADMIN"),
  getIncidentLogs
);

/* 🔹 (Future) Assign incident to user */
// router.patch(
//   "/:id/assign",
//   authenticate,
//   authorizeRoles("MANAGER", "ADMIN"),
//   assignIncident
// );

export default router;
