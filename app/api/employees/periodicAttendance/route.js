import { NextResponse } from "next/server";
import connectDB from "@/utils/dbConnect";
import PeriodicAttendance from "@/models/Employee/periodic-attendance.models";
import PayrollProcess from "@/models/Payroll/payrollProcess.models";
import Employee from "@/models/Employee/employee.models";

// GET Attendance Records
export async function GET(req) {
  const searchParams = req.nextUrl.searchParams;

  const employerId = searchParams.get("employerId");
  const pageParam = searchParams.get("page");
  const limitParam = searchParams.get("limit");
  const sortKey = searchParams.get("sortKey") || "date_to";
  const sortDirection = searchParams.get("sortDirection") === "asc" ? 1 : -1;

  const search = searchParams.get("search") || "";
  const status = searchParams.get("status");
  const from = searchParams.get("from");
  const to = searchParams.get("to");

  const sortObj = {};
  sortObj[sortKey] = sortDirection;

  await connectDB();

  try {
    // Step 1: Get all valid employeeIds for this employer
    let employeeFilter = { clientId: employerId };

    if (search) {
      employeeFilter.$or = [
        { firstName: new RegExp(search, "i") },
        { surname: new RegExp(search, "i") },
      ];
    }

    const employees = await Employee.find(employeeFilter).select("employeeId");
    const validEmployeeIds = employees.map((emp) => emp.employeeId);

    if (!validEmployeeIds.length) {
      return NextResponse.json(
        { message: "No matching employees found.", data: [], pagination: null },
        { status: 200 }
      );
    }

    // Step 2: Build attendance filter
    const baseQuery = {
      clientId: employerId,
      employeeId: { $in: validEmployeeIds },
    };

    if (status) {
      baseQuery.status = status;
    }

    if (from && to) {
      const fromDate = new Date(from);
      const toDate = new Date(to);

      baseQuery.dateRange = {
        $regex: new RegExp(
          `${fromDate.toISOString().split("T")[0]}.*to.*${toDate.toISOString().split("T")[0]}`,
          "i"
        ),
      };
    }

    // Step 3: Pagination + Sorting
    let attendance;
    let total;
    let pagination = null;

    if (pageParam && limitParam) {
      const page = parseInt(pageParam);
      const limit = parseInt(limitParam);
      const skip = (page - 1) * limit;

      total = await PeriodicAttendance.countDocuments(baseQuery);
      attendance = await PeriodicAttendance.find(baseQuery)
        .sort(sortObj)
        .skip(skip)
        .limit(limit);

      const totalPages = Math.ceil(total / limit);

      pagination = {
        total,
        totalPages,
        currentPage: page,
        limit,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      };
    } else {
      attendance = await PeriodicAttendance.find(baseQuery).sort(sortObj);
      total = attendance.length;
    }

    return NextResponse.json({
      message: "Attendance data fetched successfully.",
      data: attendance,
      ...(pagination && { pagination }),
    });
  } catch (error) {
    console.error("Error in GET periodicAttendance:", error);
    return NextResponse.json(
      { message: "Error fetching attendance data.", error },
      { status: 500 }
    );
  }
}

// POST Attendance Record (Insert or Update Single Record)
export async function POST(req) {
  await connectDB();

  try {
    const { payrollPeriodId, entries } = await req.json();

    // Validate required fields
    if (!payrollPeriodId || !entries || !entries.length) {
      return NextResponse.json(
        {
          message:
            "Invalid data. 'payrollPeriodId' and 'entries' are required.",
          success: false,
        },
        { status: 400 }
      );
    }

    // Get payroll period dates
    const period = await PayrollProcess.findById(payrollPeriodId);
    if (!period) {
      return NextResponse.json(
        { message: "Payroll period not found", success: false },
        { status: 404 }
      );
    }

    // Format date range string
    const dateRange = `${period.date_from.toISOString()} to ${period.date_to.toISOString()}`;

    // Prepare records for bulk insert
    const attendanceRecords = entries.map((entry) => ({
      employeeId: entry.employeeId,
      clientId: period.employerId,
      dateRange,
      totalWorkingHours: entry.totalWorkingHours.toString(),
      totalBreakHours: entry.totalBreakHours?.toString() || "0",
      totalDoubleTimeHours: (entry.totalDoubleTimeHours)?.toString() || "0",
      numberOfDays: (entry.numberOfDays)?.toString() || "0",
      status: entry.status || "Pending",
    }));

    // Validate individual records
    const errors = [];
    attendanceRecords.forEach((record, index) => {
      if (!record.employeeId)
        errors.push(`Entry ${index + 1}: Missing employeeId`);
      if (!record.totalWorkingHours || isNaN(record.totalWorkingHours)) {
        errors.push(`Entry ${index + 1}: Invalid working hours`);
      }
      if (!record.totalBreakHours || isNaN(record.totalBreakHours)) {
        errors.push(`Entry ${index + 1}: Invalid break hours`);
      }
    });

    if (errors.length > 0) {
      return NextResponse.json(
        {
          message: "Validation errors",
          errors,
          success: false,
        },
        { status: 400 }
      );
    }

    // Insert records
    const result = await PeriodicAttendance.insertMany(attendanceRecords, {
      ordered: false, // Continue inserting valid records even if some fail
    });

    return NextResponse.json({
      message: `Successfully created ${result.length} attendance records`,
      createdCount: result.length,
      success: true,
    });
  } catch (error) {
    console.error("Error saving attendance data:", error);
    return NextResponse.json(
      {
        message: error.message || "Error saving attendance data",
        success: false,
      },
      { status: 500 }
    );
  }
}

// PUT Update Attendance Record by ID
// export async function PUT(req, { params }) {
//   const attendanceId = params.employeeId;

//   await connectDB();

//   try {
//     const { newStatus } = await req.json();

//     // Find and update the attendance record by ID
//     const updatedAttendance = await PeriodicAttendance.findByIdAndUpdate(
//       new ObjectId(attendanceId),
//       { status: newStatus },
//       { new: true } // Return the updated document
//     );

//     if (!updatedAttendance) {
//       return NextResponse.json(
//         { message: "Attendance record not found." },
//         { status: 404 }
//       );
//     }

//     return NextResponse.json(updatedAttendance);
//   } catch (error) {
//     return NextResponse.json(
//       { message: "Error updating attendance record.", error },
//       { status: 500 }
//     );
//   }
// }
