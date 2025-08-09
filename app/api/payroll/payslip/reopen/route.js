import connectDB from "@/utils/dbConnect"; // Import database connection utility
import Payslip from "@/models/Payroll/payslip.models"; // Import the Payslip model

import { NextResponse } from 'next/server'; // Make sure to import NextResponse


export async function GET(req) {
        const searchParams = req.nextUrl.searchParams;

    const employerId = searchParams.get("employerId");
    const payrollID = searchParams.get("payrollID");
    console.log(employerId + payrollID)

    
  await connectDB(); // Connect to the database

  try {
    const payslips = await Payslip.find({ employerId: employerId, payrollId: payrollID }); // Retrieve all payslips
    const deletePayslip = await Payslip.deleteMany({employerId: employerId, payrollId:payrollID})
    return NextResponse.json({success: true,data:payslips, deleted:deletePayslip, status: 200 });
  } catch (error) {
    return NextResponse.json({ message: "Error fetching payslips", error }, { status: 500 });
  }
}
