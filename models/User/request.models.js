import mongoose from "mongoose";

const BreakSchema = new mongoose.Schema({
  breakIn: { type: String },
  breakOut: { type: String },
});

// models/Request.js
const requestSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["leave", "attendance"],
      required: [true, "Request type is required"],
    },
    employerId: {
      type: String,
      required: [true, "Employer reference is required"],
    },
    employeeId: {
      type: String,
      required: [true, "Employee reference is required"],
    },
    status: {
      type: String,
      enum: ["Pending", "Approved", "Rejected"],
      default: "Pending",
    },
    reason: {
      type: String,
      required: [true, "Reason is required"],
      trim: true,
    },
    // Fields for leave requests
    leaveType: {
      type: String,
      required: function () {
        return this.type === "leave";
      },
    },
    startDate: {
      type: Date,
      required: function () {
        return this.type === "leave";
      },
    },
    endDate: {
      type: Date,
      required: function () {
        return this.type === "leave";
      },
    },

    leaveDurationType: {
      type: String,
      enum: ["full-day", "half-day", "hourly"],
      default: "full-day",
      required: function () {
        return this.type === "leave";
      },
    },
    halfDayPeriod: {
      type: String,
      enum: ["morning", "afternoon"],
      required: function () {
        return this.leaveDurationType === "half-day";
      },
    },
    startTime: {
      type: String, // e.g., "09:00"
      required: function () {
        return this.leaveDurationType === "hourly";
      },
    },
    endTime: {
      type: String, // e.g., "11:00"
      required: function () {
        return this.leaveDurationType === "hourly";
      },
    },
    duration: { type: Number }, // Duration in days (e.g., 1, 0.5, 0.25)

    leaveId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Leave",
      required: function () {
        return this.type === "leave";
      },
    },

    isPaidLeave: {
      type: Boolean,
      default: true,
      required: function () {
        return this.type === "leave";
      },
    },
    // // Fields for attendance requests
    // date: {
    //   type: Date,
    //   required: function() { return this.type === 'attendance'; }
    // },
    checkIn: {
      type: String,
      required: function () {
        return this.type === "attendance";
      },
    },
    checkOut: {
      type: String,
      required: function () {
        return this.type === "attendance";
      },
      
    },

    breaks: {
      type: [BreakSchema],
      default: [],
      required: function () {
        return this.type === "attendance";
      },
      validate: {
        validator: function(breaks) {
          if (this.type === "attendance") {
            // For attendance requests, breaks array is required but can be empty
            // If breaks exist, validate that all breaks have both breakIn and breakOut
            if (breaks && breaks.length > 0) {
              return breaks.every(breakItem => 
                breakItem.breakIn && breakItem.breakOut && 
                breakItem.breakIn < breakItem.breakOut
              );
            }
            return true; // Empty breaks array is allowed for attendance
          }
          return true;
        },
        message: "All breaks must have valid breakIn and breakOut times, with breakIn before breakOut"
      }
    },


  },
  {
    timestamps: true,
    // discriminatorKey: 'type'
  }
);

// Add virtual field for duration (leave requests)
//   requestSchema.virtual('duration').get(function() {
//     if (this.type === 'leave' && this.startDate && this.endDate) {
//       const diffTime = Math.abs(this.endDate - this.startDate);
//       return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // Include both start and end dates
//     }
//     return null;
//   });

const Request =
  mongoose.models.Request || mongoose.model("Request", requestSchema);
export default Request;
