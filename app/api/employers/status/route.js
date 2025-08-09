import { NextResponse } from "next/server";
import connectDB from "@/utils/dbConnect";
import Employee from "@/models/Employee/employee.models";
import User from "@/models/user.models";
import mongoose from "mongoose";
import Employer from "@/models/employer.models";

export async function PUT(request) {
  const { employerId, status } = await request.json();

  if (!employerId || !status) {
    return NextResponse.json(
      { success: false, message: "Employer ID and status are required" },
      { status: 400 }
    );
  }

  if (!["ACTIVE", "INACTIVE"].includes(status)) {
    return NextResponse.json(
      { success: false, message: "Invalid status value" },
      { status: 400 }
    );
  }

  await connectDB();

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // 1. Update Employer status
    const updatedEmployer = await Employer.findOneAndUpdate(
      { _id: employerId },
      { status },
      { new: true, session }
    );

    if (!updatedEmployer) {
      throw new Error("Employer not found");
    }

    // 2. Update all Employees under this employer
    await Employee.updateMany(
      { clientId: updatedEmployer.employerId },
      { status },
      { session }
    );

    // 3. Update all Users (both employer and employees)
    // Get all employee IDs for this employer
    const employees = await Employee.find(
      { clientId: updatedEmployer.employerId },
      { employeeId: 1 },
      { session }
    ).lean();

    const employeeUserIds = employees.map((emp) => emp.employeeId);
    const allUserIds = [updatedEmployer.employerId, ...employeeUserIds];

    await User.updateMany(
      { username: { $in: allUserIds } },
      { isActive: status === "ACTIVE" },
      { session }
    );

    await session.commitTransaction();
    session.endSession();

    return NextResponse.json({
      success: true,
      message: "Employer status and related records updated successfully",
      data: updatedEmployer,
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error("Error updating employer status:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Failed to update employer status",
        error: error.message,
      },
      { status: 500 }
    );
  }
}