//api/request/route.js
import connectDB from "@/utils/dbConnect";
import Request from "@/models/User/request.models";
import { NextResponse } from "next/server";
import Employee from "@/models/Employee/employee.models";

export async function GET(request, { params }) {
  const searchParams = request.nextUrl.searchParams;
  const type = searchParams.get("type");
  const employerId = searchParams.get("employerId");
  const status = searchParams.get("status");
  const search = searchParams.get("search")?.toLowerCase() || "";
  const sortBy = searchParams.get("sortBy") || "createdAt";
  const sortOrder = searchParams.get("sortOrder") === "asc" ? 1 : -1;
  const page = parseInt(searchParams.get("page")) || 1;
  const limit = parseInt(searchParams.get("limit")) || 10;

  await connectDB();

  try {
    // Step 1: Get all valid employeeIds for this employer
    const employees = await Employee.find({ clientId: employerId }).select(
      "employeeId"
    );
    const validEmployeeIds = employees.map((emp) => emp.employeeId);

    if (!validEmployeeIds.length) {
      return NextResponse.json(
        { message: "No employees found for this employer." },
        { status: 200 }
      );
    }

    // Step 2: Build base query
    const baseQuery = {
      employeeId: { $in: validEmployeeIds },
      employerId,
      type: type || { $exists: true },
      ...(status !== "" ? { status } : {}),
    };

    // Optional search
    if (search) {
      baseQuery.$or = [
        { employeeId: { $regex: search, $options: "i" } },
        { firstName: { $regex: search, $options: "i" } },
        { status: { $regex: search, $options: "i" } },
      ];
    }

    // Step 3: Sorting and Pagination
    const skip = (page - 1) * limit;
    const total = await Request.countDocuments(baseQuery);
    const requests = await Request.find(baseQuery)
      .sort({ [sortBy]: sortOrder })
      .skip(skip)
      .limit(limit);

    return NextResponse.json(
      {
        data: requests,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: "Failed to fetch Request records.", error: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  await connectDB();
  try {
    const searchParams = request.nextUrl.searchParams;
    const id = searchParams.get("id");
    const requestID = await Request.findById(id);

    if (!requestID) {
      return NextResponse.json(
        { message: "Request not found" },
        { status: 404 }
      );
    }

    if (requestID.status === "Approved" && requestID.type === "leave") {
      const employee = await Employee.findOne({
        employeeId: requestID.employeeId,
      });
      if (employee) {
        const leaveIndex = employee.leaves.findIndex(
          (l) => l.leaveId === requestID.leaveId.toString()
        );
        if (leaveIndex !== -1) {
          employee.leaves[leaveIndex].available += requestID.duration;
          await employee.save();
        }
      }
    }

    await Request.findByIdAndDelete(id);
    return NextResponse.json(
      { message: "Request deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: "Server error", error: error.message },
      { status: 500 }
    );
  }
}
