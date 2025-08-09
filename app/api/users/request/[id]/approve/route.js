// File: app/api/users/requests/[id]/approve/route.js
import { NextResponse } from "next/server";
import Request from "@/models/User/request.models"; // Adjust import path as needed
import connectDB from '@/utils/dbConnect';
import Employee from "@/models/Employee/employee.models";

export async function PUT(request, { params }) {
  try {
    await connectDB();
    const { id } = await params;
    const existingRequest = await Request.findById(id);

    if (!existingRequest) {
      return NextResponse.json({ message: 'Request not found' }, { status: 404 });
    }

    console.log(existingRequest.employeeId)

    if (existingRequest.status === 'Pending' && existingRequest.type === 'leave' &&existingRequest.isPaidLeave) {
      const employee = await Employee.findOne({ employeeId: existingRequest.employeeId });
      if (employee) {
        console.log("Existing Request1",existingRequest)

        const leaveIndex = employee.leaves.findIndex(
          (l) => l.leaveId === existingRequest.leaveId.toString()
        );
        if (leaveIndex !== -1) {
          console.log("Existing Request 2",existingRequest.duration)

          employee.leaves[leaveIndex].available -= existingRequest.duration;
          await employee.save();
        }
      }
    }

    existingRequest.status = 'Approved';
    console.log("Existing Request",existingRequest)
    const updatedRequest = await existingRequest.save();

    return NextResponse.json(
      { data: updatedRequest, message: 'Request approved successfully' },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: 'Failed to approve request', error: error.message },
      { status: 500 }
    );
  }
}