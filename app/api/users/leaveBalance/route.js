///api/users/leaveBalance
import connectDB from '@/utils/dbConnect';
import { NextResponse } from "next/server";
import Employee from '@/models/Employee/employee.models';

export async function GET(request) {
  await connectDB();
  const searchParams = request.nextUrl.searchParams;
  const employeeId = searchParams.get('employeeId');

  try {

    // Fetch employee's leave balances
    const employee = await Employee.findOne({ employeeId: employeeId });
    const leaveBalances = employee ? employee.leaves : [];

    return NextResponse.json({ leaveBalances }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { message: "Failed to fetch Request records.", error: error.message },
      { status: 500 }
    );
  }
}
