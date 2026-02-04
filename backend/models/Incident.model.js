import mongoose from "mongoose";

const incidentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    severity: {
      type: String,
      enum: ["P0", "P1", "P2", "P3"],
      required: true,
      index: true,
    },

    status: {
      type: String,
      enum: ["OPEN", "INVESTIGATING", "RESOLVED", "CLOSED"],
      default: "OPEN",
      index: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },

    resolutionSummary: {
      type: String,
      trim: true,
    },

    resolvedAt: {
      type: Date,
      default: null,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

/* 🔥 Compound indexes for dashboard & filtering */
incidentSchema.index({ severity: 1, status: 1 });
incidentSchema.index({ createdAt: -1 });

/* 🔥 Auto-manage resolvedAt on SAVE */
incidentSchema.pre("save", function () {
  if (!this.isModified("status")) return;

  if (this.status === "RESOLVED" || this.status === "CLOSED") {
    this.resolvedAt = new Date();
  } else {
    this.resolvedAt = null;
  }
});

/* 🔥 Auto-manage resolvedAt on UPDATE (PATCH / findOneAndUpdate) */
incidentSchema.pre("findOneAndUpdate", function () {
  const update = this.getUpdate();
  if (!update) return;

  const status =
    update.status ??
    update.$set?.status;

  if (!status) return;

  if (["RESOLVED", "CLOSED"].includes(status)) {
    this.set({ resolvedAt: new Date() });
  } else {
    this.set({ resolvedAt: null });
  }
});

export default mongoose.model("Incident", incidentSchema);
