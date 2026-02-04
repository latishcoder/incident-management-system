import mongoose from "mongoose";

const incidentLogSchema = new mongoose.Schema(
  {
    incident: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Incident",
      required: true,
      index: true,
    },

    action: {
      type: String,
      enum: [
        "INCIDENT_CREATED",
        "STATUS_UPDATED",
        "ASSIGNED",
        "COMMENT_ADDED",
        "INCIDENT_CLOSED",
      ],
      required: true,
      index: true,
    },

    previousValue: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },

    newValue: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },

    comment: {
      type: String,
      trim: true,
      maxlength: 1000,
    },

    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

/* 🔥 Optimized timeline queries */
incidentLogSchema.index({ incident: 1, createdAt: -1 });

/* 🔥 Guardrail: ensure incident is always present */
incidentLogSchema.pre("validate", function () {
  if (!this.incident) {
    throw new Error("Incident reference is required for IncidentLog");
  }
});

export default mongoose.model("IncidentLog", incidentLogSchema);
