import { Incident, IncidentLog } from "../models/index.js";

export const createIncident = async (req, res, next) => {
  try {
    const { title, description, severity } = req.body;

    if (!title || !description || !severity) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const incident = await Incident.create({
      title,
      description,
      severity,
      createdBy: req.user.id,
    });

    await IncidentLog.create({
      incidentId: incident._id,
      action: "INCIDENT_CREATED",
      newValue: {
        status: incident.status,
        severity: incident.severity,
      },
      performedBy: req.user.id,
    });

    res.status(201).json(incident);
  } catch (err) {
    next(err);
  }
};

export const updateIncidentStatus = async (req, res, next) => {
  try {
    const { status, comment, resolutionSummary } = req.body;
    const incidentId = req.params.id;

    const allowedStatuses = [
      "OPEN",
      "INVESTIGATING",
      "MITIGATED",
      "RESOLVED",
      "CLOSED",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const incident = await Incident.findById(incidentId);
    if (!incident) {
      return res.status(404).json({ message: "Incident not found" });
    }

    const currentIndex = allowedStatuses.indexOf(incident.status);
    const nextIndex = allowedStatuses.indexOf(status);

    if (nextIndex <= currentIndex) {
      return res.status(400).json({
        message: "Invalid status transition",
      });
    }

    // Resolution required for high severity
    if (
      ["P0", "P1"].includes(incident.severity) &&
      ["RESOLVED", "CLOSED"].includes(status) &&
      !resolutionSummary
    ) {
      return res.status(400).json({
        message: "Resolution summary required for high severity incidents",
      });
    }

    const previousStatus = incident.status;

    incident.status = status;
    if (resolutionSummary) {
      incident.resolutionSummary = resolutionSummary;
    }
    if (status === "RESOLVED") {
      incident.resolvedAt = new Date();
    }

    await incident.save();

    await IncidentLog.create({
      incidentId: incident._id,
      action: "STATUS_UPDATED",
      previousValue: { status: previousStatus },
      newValue: { status },
      comment,
      performedBy: req.user.id,
    });

    res.json(incident);
  } catch (err) {
    next(err);
  }
};



export const getIncidentLogs = async (req, res, next) => {
  try {
    const incidentId = req.params.id;

    const incident = await Incident.findById(incidentId);
    if (!incident) {
      return res.status(404).json({ message: "Incident not found" });
    }

    const logs = await IncidentLog.find({ incidentId })
      .populate("performedBy", "name role")
      .sort({ createdAt: 1 }); // oldest → newest

    res.json({
      incidentId,
      totalLogs: logs.length,
      logs,
    });
  } catch (err) {
    next(err);
  }
};
