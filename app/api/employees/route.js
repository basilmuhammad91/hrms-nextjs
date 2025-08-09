import { NextResponse } from "next/server";
import connectDB from "@/utils/dbConnect";
import Employee from "@/models/Employee/employee.models";
import { ObjectId } from "bson";
import User from "@/models/user.models";

export async function GET(request) {
  const searchParams = request.nextUrl.searchParams;

  const departmentId = searchParams.get("departmentId");
  const employerId = searchParams.get("employerId");
  const managerId = searchParams.get("managerId");
  const pageParam = searchParams.get("page");
  const limitParam = searchParams.get("limit");
  const isNoActive = searchParams.get("inactive") || "All";

  const sortKey = searchParams.get("sortKey") || "createdAt";
  const sortDirection = searchParams.get("sortDirection") === "asc" ? 1 : -1;
  const searchQuery = searchParams.get("search")?.toLowerCase() || "";

  let page = parseInt(pageParam);
  const limit = parseInt(limitParam);

  await connectDB();

  try {
    const query = {};
    console.log()
    if(isNoActive!=="All"){
      query.status = isNoActive
      page=1
    }

    if (departmentId) {
      query.department = departmentId;
    } else if (employerId) {
      query.clientId = employerId;
    } else if (managerId) {
      if (ObjectId.isValid(managerId)) {
        query.manager = new ObjectId(managerId);
      } else {
        return NextResponse.json(
          {
            success: false,
            message: "Invalid managerId format",
          },
          { status: 400 }
        );
      }
    }

    if (searchQuery) {
      query.$or = [
        { firstName: { $regex: searchQuery, $options: "i" } },
        { surname: { $regex: searchQuery, $options: "i" } },
        { emailAddress: { $regex: searchQuery, $options: "i" } },
        { phoneNumber: { $regex: searchQuery, $options: "i" } },
      ];
    }

    const skip = (page - 1) * limit;

    const total = await Employee.countDocuments(query);
    const data = await Employee.find(query)
      .sort({ [sortKey]: sortDirection })
      .skip(skip)
      .limit(limit);

    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      message: "Employees fetched successfully",
      data,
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
      {
        success: false,
        error: error.message,
      },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  await connectDB();
  try {
    const body = await request.json();

    // Check if the body is an array for bulk insert
    if (Array.isArray(body)) {
      // Bulk insert employees
      const employees = await Employee.insertMany(body);
      console.log("Bulk Employees Inserted", employees);

      // Create corresponding users for each employee
      const newUsers = employees.map((employee) => ({
        username: employee.employeeId, // Assuming employeeId exists in the employee object
        email: employee.emailAddress, // Assuming emailAddress exists in the employee object
        password: "admin", // You might want to generate a more secure password
        role: "User",
      }));

      // Bulk insert users
      await User.insertMany(newUsers);

      return NextResponse.json(
        { message: "Bulk employers added to the Database", data: employees },
        { status: 201 }
      );
    } else {
      // Process single employee
      const employer = new Employee(body);
      console.log("Employer", employer);

      // Save the document in MongoDB
      await employer.save();

      // Create a User for this Employer
      const newUser = new User({
        username: employer.employeeId,
        email: employer.emailAddress,
        password: "admin", // You can generate a secure default password
        role: "User",
      });

      // Save the User in MongoDB
      await newUser.save();

      return NextResponse.json(
        { message: "Employer added to the Database", data: employer },
        { status: 201 }
      );
    }
  } catch (error) {
    return NextResponse.json(
      { message: `Employer Not Added: ${error.message}` },
      { status: 400 }
    );
  }
}
