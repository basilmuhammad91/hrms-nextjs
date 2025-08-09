//api/request/[id]/route.js
import connectDB from "@/utils/dbConnect";
import Request from "@/models/User/request.models";
import { NextResponse } from "next/server";
import Employee from "@/models/Employee/employee.models";
import Leave from "@/models/Employee/leaves.models"

export async function GET(request, { params }) {
  await connectDB();
  const searchParams = request.nextUrl.searchParams;
  const type = searchParams.get("type");
  const employeeId = params.id;

  try {
    const requests = await Request.find({ employeeId: employeeId, type: type });

    // // Fetch employee's leave balances
    // const employee = await Employee.findOne({ employeeId: employeeId });
    // const leaveBalances = employee ? employee.leaves : [];

    if (!requests || requests.length === 0) {
      return NextResponse.json(
        { leaveBalances, message: "No Request records found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ requests }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { message: "Failed to fetch Request records.", error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  const body = await request.json();
  await connectDB();

  try {
    // Calculate duration
    let duration;
    if (body.leaveDurationType === 'full-day') {
      const start = new Date(body.startDate);
      const end = new Date(body.endDate);
      duration = Math.floor((end - start) / (1000 * 60 * 60 * 24)) + 1;
    } else if (body.leaveDurationType === 'half-day') {
      duration = 0.5;
    } else if (body.leaveDurationType === 'hourly') {
      const startTime = new Date(`1970-01-01T${body.startTime}:00`);
      const endTime = new Date(`1970-01-01T${body.endTime}:00`);
      const hours = (endTime - startTime) / (1000 * 60 * 60);
      duration = hours / 8;
    }
    body.duration = duration;

    // Check leave balance for paid/unpaid determination
    if (body.type === 'leave') {
      const employee = await Employee.findOne({ employeeId: body.employeeId });
      if (employee) {
        const leaveBalance = employee.leaves.find(
          (l) => l.leaveId === body.leaveId.toString()
        );
        
        if (leaveBalance) {
          // Determine if leave is paid or unpaid
          if (duration > leaveBalance.available) {
            body.isPaidLeave = leaveBalance.available > 0; // false if no balance, true if partial balance
          } else {
            body.isPaidLeave = true; // Fully paid
          }
        } else {
          body.isPaidLeave = false; // No leave type found, unpaid
        }
      }
    }

    // Create request without deducting balance
    const requestBody = await Request.create(body);
    return NextResponse.json({ data: requestBody }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { message: 'Failed to create request', error: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  await connectDB();
  const body = await request.json();

  try {
    const existingRequest = await Request.findById(body._id);
    if (!existingRequest) {
      return NextResponse.json({ error: 'Request not found' }, { status: 404 });
    }

    // Calculate new duration
    let newDuration;
    if (body.leaveDurationType === 'full-day') {
      const start = new Date(body.startDate);
      const end = new Date(body.endDate);
      newDuration = Math.floor((end - start) / (1000 * 60 * 60 * 24)) + 1;
    } else if (body.leaveDurationType === 'half-day') {
      newDuration = 0.5;
    } else if (body.leaveDurationType === 'hourly') {
      const startTime = new Date(`1970-01-01T${body.startTime}:00`);
      const endTime = new Date(`1970-01-01T${body.endTime}:00`);
      const hours = (endTime - startTime) / (1000 * 60 * 60);
      newDuration = hours / 8;
    }
    body.duration = newDuration
    body.status = "Pending";


    // Adjust leave balance if already approved
    if (existingRequest.status === 'Approved' && body.type === 'leave') {
      console.log("Existing Request")
      const employee = await Employee.findOne({ employeeId: body.employeeId });
      if (employee) {
        const oldLeaveIndex = employee.leaves.findIndex(
          (l) => l.leaveId === existingRequest.leaveId.toString()
        );
        if (oldLeaveIndex !== -1) {
      console.log("Existing Request 1")

          employee.leaves[oldLeaveIndex].available += existingRequest.duration;
        }
        const newLeaveIndex = employee.leaves.findIndex(
          (l) => l.leaveId === body.leaveId.toString()
        );
      //   if (newLeaveIndex !== -1) {
      // console.log("Existing Request 2")

      //     employee.leaves[newLeaveIndex].available -= newDuration;
      //   }
        await employee.save();
      }
    }

    const updatedRequest = await Request.findByIdAndUpdate(body._id, body, { new: true });
    return NextResponse.json({ data: updatedRequest }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { message: 'Failed to update request', error: error.message },
      { status: 500 }
    );
  }
}
// Helper function
const calculateDays = (start, end) => {
  const timeDiff = end - start;
  console.log("time Diff",Math.floor(timeDiff / (1000 * 60 * 60 * 24)) + 1)
  return Math.floor(timeDiff / (1000 * 60 * 60 * 24)) + 1;
};
