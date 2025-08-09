// File: app/api/requests/[id]/reject/route.js
import { NextResponse } from "next/server";
import Request from "@/models/User/request.models"; // Adjust import path as needed
import connectDB from '@/utils/dbConnect';
import Employee from "@/models/Employee/employee.models";

export async function PUT(request, { params }) {
  try {
    await connectDB();
    const { id } = params;
    const body = await request.json();
    const { reason } = body;
    const existingRequest = await Request.findById(id);

    if (!existingRequest) {
      return NextResponse.json({ message: 'Request not found' }, { status: 404 });
    }

    if (existingRequest.status === 'Approved' && existingRequest.type === 'leave' && existingRequest.isPaidLeave) {
      const employee = await Employee.findOne({ employeeId: existingRequest.employeeId });
      if (employee) {
        const leaveIndex = employee.leaves.findIndex(
          (l) => l.leaveId === existingRequest.leaveId.toString()
        );
        if (leaveIndex !== -1) {
          employee.leaves[leaveIndex].available += existingRequest.duration;
          await employee.save();
        }
      }
    }

    existingRequest.status = 'Rejected';
    existingRequest.rejectionReason = reason;
    const updatedRequest = await existingRequest.save();

    return NextResponse.json(
      { data: updatedRequest, message: 'Request rejected successfully' },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: 'Failed to reject request', error: error.message },
      { status: 500 }
    );
  }
}