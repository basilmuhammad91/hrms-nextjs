import { NextResponse } from "next/server";
import connectDB from "@/utils/dbConnect";
import Manager from "@/models/Employee/manager.models";
import Department from "@/models/Employee/department.models";
import User from "@/models/user.models";

export async function GET(request) {
  await connectDB();
  const searchParams = request.nextUrl.searchParams;
  const employerId = searchParams.get("employerId");
  const page = parseInt(searchParams.get("page")) || 1;
  const limit = parseInt(searchParams.get("limit")) || 10;
  try {
    const skip = (page - 1) * limit;
    const total = await Manager.countDocuments({ clientId: employerId });
    const data = await Manager.find({ clientId: employerId })
      .populate("departmentId")
      .populate("employeeId")
      .skip(skip)
      .limit(limit);

    // Calculate total pages
    const totalPages = Math.ceil(total / limit);
    return NextResponse.json({
      success: true,
      data: data,
      pagination: {
        total,
        totalPages,
        currentPage: page,
        limit,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  await connectDB();
  try {
    const body = await request.json();
    // console.log(body.data.length)

    console.log(body.length);
    // Validate if the request contains at least one location
    if (!body.data || body.data.length === 0) {
      return NextResponse.json(
        { success: false, error: "At least one Manager is required" },
        { status: 400 }
      );
    }

    // Trim all string values in each object
    const cleanedData = body.data.map((entry) => {
      const cleanedEntry = {};
      for (const key in entry) {
        const value = entry[key];
        cleanedEntry[key] =
          typeof value === "string" ? value.trim() : value;
      }
      return cleanedEntry;
    });

    const data = await Manager.insertMany(cleanedData);

    // Update the corresponding users to set isManager to true
    const employeeIds = body.data.map((manager) => manager.employeeId); // Extract employeeIds from the request body

    // Update users where employeeId matches the ones in the manager data
    await User.updateMany(
      { username: { $in: employeeIds } }, // Find users with employeeIds from the manager data
      { $set: { isManager: true } } // Set isManager to true
    );

    return NextResponse.json({ success: true, data: data }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 400 }
    );
  }
}
