import mongoose from "mongoose";

const incidentLogSchema = new mongoose.Schema(
  {
    incidentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Incident",
      required: true,
      index: true,
    },
    action: {
      type: String,
      required: true, // e.g. STATUS_CHANGE, COMMENT_ADDED
    },
    previousValue: {
      type: Object,
      default: null,
    },
    newValue: {
      type: Object,
      default: null,
    },
    comment: {
      type: String,
      trim: true,
    },
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

export default mongoose.model("IncidentLog", incidentLogSchema);
