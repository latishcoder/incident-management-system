import express from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";
import {
  createIncident,
  updateIncidentStatus, getIncidentLogs,
} from "../controllers/incident.controller.js";

const router = express.Router();

// CREATE incident
router.post(
  "/",
  authenticate,
  authorizeRoles("ENGINEER", "ADMIN"),
  createIncident
);

// UPDATE incident status
router.patch(
  "/:id/status",
  authenticate,
  authorizeRoles("ENGINEER", "ADMIN", "MANAGER"),
  updateIncidentStatus
);

router.get(
  "/:id/logs",
  authenticate,
  authorizeRoles("ENGINEER", "MANAGER", "ADMIN"),
  getIncidentLogs
);
export default router;
