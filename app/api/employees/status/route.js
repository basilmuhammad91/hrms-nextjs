// app/api/employees/status/route.js
import { NextResponse } from "next/server";
import connectDB from "@/utils/dbConnect";
import Employee from "@/models/Employee/employee.models";
import User from "@/models/user.models";

export async function PUT(request) {
  const { employeeId, status } = await request.json();

  if (!employeeId || !status) {
    return NextResponse.json(
      { success: false, message: "Employee ID and status are required" },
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

  try {
    // Update Employee status
    const updatedEmployee = await Employee.findByIdAndUpdate(
      employeeId,
      { status },
      { new: true }
    );

    if (!updatedEmployee) {
      return NextResponse.json(
        { success: false, message: "Employee not found" },
        { status: 404 }
      );
    }

    // Update corresponding User's isActive status
    await User.findOneAndUpdate(
      { username: updatedEmployee.employeeId },
      { isActive: status === "ACTIVE" }
    );

    return NextResponse.json({
      success: true,
      message: "Employee status updated successfully",
      data: updatedEmployee,
    });
  } catch (error) {
    console.error("Error updating employee status:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Failed to update employee status",
        error: error.message,
      },
      { status: 500 }
    );
  }
}
