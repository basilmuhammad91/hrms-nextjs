// models/PeriodicAttendance.js

import mongoose from "mongoose";

const PeriodicAttendanceSchema = new mongoose.Schema(
  {
    clientId: {
      type: String,
      required: true,
    },
    employeeId: {
      type: String,
      required: true,
    },
    dateRange: {
      type: String,
      required: true,
    },
    totalBreakHours: {
      type: String,
      default: "0",
    },
    totalWorkingHours: {
      type: String,
    },
    totalDoubleTimeHours: {
      type: String,
      default: "0",
    },
    numberOfDays: {
      type: String,
      default: "0",
    },
    status: {
      type: String,
      required: true,
    },
    rejectionReason: {
      type: String,
      required: function () {
        return this.status === "Rejected";
      },
    },
  },
  {
    timestamps: true,
  }
);

const PeriodicAttendance =
  mongoose.models.PeriodicAttendance ||
  mongoose.model("PeriodicAttendance", PeriodicAttendanceSchema);

export default PeriodicAttendance;
