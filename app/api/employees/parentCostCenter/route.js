import { NextResponse } from "next/server";
import connectDB from "@/utils/dbConnect";
import ParentCostCenter from "@/models/Employee/parent-cost-center.models";

export async function GET(request) {
  const searchParams = request.nextUrl.searchParams;
  const employerId = searchParams.get("employerId");
  const page = parseInt(searchParams.get("page")) || 1;
  const limit = parseInt(searchParams.get("limit")) || 10;

  await connectDB();
  try {
    const skip = (page - 1) * limit;

    const total = await ParentCostCenter.countDocuments({
      employerId: employerId,
    });
    const costCenters = await ParentCostCenter.find({ employerId: employerId })
      .skip(skip)
      .limit(limit);

    // Calculate total pages
    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      success: true,
      data: costCenters,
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
    console.log(body.data.length);

    // Validate if the request contains at least one location
    if (!body.data || body.data.length === 0) {
      return NextResponse.json(
        { success: false, error: "At least one CostCenter is required" },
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

    const costCenters = await ParentCostCenter.insertMany(cleanedData);
    return NextResponse.json(
      { success: true, data: costCenters },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 400 }
    );
  }
}
