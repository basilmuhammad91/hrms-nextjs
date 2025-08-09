import { NextResponse } from "next/server";
import connectDB from "@/utils/dbConnect";
import PayrollProcess from "@/models/Payroll/payrollProcess.models";
import Payslip from "@/models/Payroll/payslip.models";

export async function GET(request) {
  const searchParams = request.nextUrl.searchParams;
  const pageParam = searchParams.get("page");
  const limitParam = searchParams.get("limit");
  const employerId = searchParams.get("employerId");
  const state = searchParams.get("state") || "";
  const sortKey = searchParams.get("sortKey") || "date_to";
const sortDirection = searchParams.get("sortDirection") === "asc" ? 1 : -1;

const sortObj = {};
sortObj[sortKey] = sortDirection;


  try {
    let payrolls;
    let total;
    let pagination = null;

    // Common stats
    const currentMonth = new Date().getMonth() + 1;
    const currentMonthCount = await PayrollProcess.countDocuments({
      employerId,
      month_no: currentMonth,
    });
    const pendingPayrollsCount = await PayrollProcess.countDocuments({
      employerId,
      isProcessed: false,
    });

    if (pageParam && limitParam) {
      const page = parseInt(pageParam);
      const limit = parseInt(limitParam);
      const skip = (page - 1) * limit;

      total = await PayrollProcess.countDocuments({ employerId });
      payrolls = await PayrollProcess.find({ employerId })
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
      // Return all data without pagination
      payrolls = await PayrollProcess.find({ 
        employerId: employerId,
        status: { $ne: state } 
      })
        .sort({ date_to: -1 });
      total = payrolls.length;
    }

    return NextResponse.json({
      success: true,
      data: payrolls,
      ...(pagination && { pagination }),
      stats: {
        totalPayrolls: total,
        currentMonth: currentMonthCount,
        pendingPayrolls: pendingPayrollsCount,
      },
    }, { status: 200 });

  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}


export async function POST(request) {
  try {
    await connectDB();

    // Parse the incoming request body
    const { date_from, date_to, employerId, recurringConfig } =
      await request.json();

    if (!date_from || !date_to || !employerId) {
      return NextResponse.json(
        {
          success: false,
          error: "All fields (date_from, date_to, employerId) are required.",
        },
        { status: 400 }
      );
    }

    const fromDate = new Date(date_from);
    const toDate = new Date(date_to);

    // Validate that `date_from` is before `date_to`
    if (fromDate >= toDate) {
      return NextResponse.json(
        {
          success: false,
          error: "`date_from` must be earlier than `date_to`.",
        },
        { status: 400 }
      );
    }

    // Function to create a single payroll period
    const createPayrollPeriod = async (startDate, endDate) => {
      // Check for overlapping date ranges in the database
      const overlappingPayroll = await PayrollProcess.findOne({
        employerId,
        $or: [{ date_from: { $lte: endDate }, date_to: { $gte: startDate } }],
      });

      if (overlappingPayroll) {
        throw new Error(
          "Overlapping payroll period exists. Please adjust the dates."
        );
      }

      // Calculate year and base month
      const year = startDate.getFullYear();
      const baseMonthNo = startDate.getMonth() + 1; // JavaScript months are 0-based

      // Count days in current month vs next month for this week
      let daysInCurrentMonth = 0;
      let daysInNextMonth = 0;

      const tempDate = new Date(startDate);
      while (tempDate <= endDate) {
        if (tempDate.getMonth() === startDate.getMonth()) {
          daysInCurrentMonth++;
        } else {
          daysInNextMonth++;
        }
        tempDate.setDate(tempDate.getDate() + 1);
      }

      // Determine which month to assign this week to
      const monthNo =
        daysInNextMonth > daysInCurrentMonth
          ? (baseMonthNo % 12) + 1
          : baseMonthNo;

      // Calculate week number
      let weekNo;
      if (daysInNextMonth > daysInCurrentMonth) {
        weekNo = 1;
      } else {
        const firstDayOfMonth = new Date(year, monthNo - 1, 1);
        const firstWeekDay = firstDayOfMonth.getDay();
        const dateOfMonth = startDate.getDate();
        weekNo = Math.ceil((dateOfMonth + firstWeekDay) / 7);
      }

      // Generate a unique payroll ID
      const payrollId = Math.floor(Math.random() * 1000000);

      // Create a new payroll process
      const newPayroll = new PayrollProcess({
        payroll_id: payrollId,
        date_from: startDate,
        date_to: endDate,
        month_no: monthNo,
        week_no: weekNo,
        year,
        employerId,
        isRecurring: !!recurringConfig,
        recurringConfig: recurringConfig || null,
      });

      return await newPayroll.save();
    };

    // Handle recurring payrolls
    if (recurringConfig) {
      const { frequency, repeatEvery, selectedDays, endDate } = recurringConfig;
      const recurringEndDate = endDate ? new Date(endDate) : null;
      const createdPayrolls = [];
      let currentStart = new Date(fromDate);
      let currentEnd = new Date(toDate);

      // Calculate the duration in days of the initial period
      const durationDays =
        Math.round((toDate - fromDate) / (1000 * 60 * 60 * 24)) + 1;

      while (!recurringEndDate || currentStart <= recurringEndDate) {
        // Create the payroll period
        const payroll = await createPayrollPeriod(currentStart, currentEnd);
        createdPayrolls.push(payroll);

        // Calculate next period dates based on frequency
        const nextStart = new Date(currentStart);
        const nextEnd = new Date(currentEnd);

        if (frequency === "day") {
          nextStart.setDate(nextStart.getDate() + repeatEvery);
          nextEnd.setDate(nextEnd.getDate() + repeatEvery);
        } else if (frequency === "week") {
          // For weekly, we need to find the next occurrence that matches selected days
          if (selectedDays && selectedDays.length > 0) {
            // This is more complex - you might want to generate each selected day separately
            // For simplicity, we'll just advance by the repeatEvery weeks
            nextStart.setDate(nextStart.getDate() + 7 * repeatEvery);
            nextEnd.setDate(nextEnd.getDate() + 7 * repeatEvery);
          } else {
            nextStart.setDate(nextStart.getDate() + 7 * repeatEvery);
            nextEnd.setDate(nextEnd.getDate() + 7 * repeatEvery);
          }
        } else if (frequency === "month") {
          nextStart.setMonth(nextStart.getMonth() + repeatEvery);
          nextEnd.setMonth(nextEnd.getMonth() + repeatEvery);
          // Adjust end date to maintain the same duration
          nextEnd.setDate(nextStart.getDate() + durationDays - 1);
        }

        // Break if we've reached the end date
        if (recurringEndDate && nextStart > recurringEndDate) break;

        currentStart = nextStart;
        currentEnd = nextEnd;
      }

      return NextResponse.json(
        {
          success: true,
          data: createdPayrolls,
          message: `Created ${createdPayrolls.length} recurring payroll periods`,
        },
        { status: 201 }
      );
    }

    // Handle single payroll period
    const savedPayroll = await createPayrollPeriod(fromDate, toDate);
    return NextResponse.json(
      { success: true, data: savedPayroll },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error in creating payroll process:", error.message);
    return NextResponse.json(
      {
        success: false,
        error: error.message,
      },
      { status: 500 }
    );
  }
}

export async function PUT(request, value) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const payrollID = searchParams.get("payrollID");

    await connectDB();

    // Fetch all payroll processes
    const updatedPayroll = await PayrollProcess.findOneAndUpdate(
      { payroll_id: payrollID },
      {
        $set: {
          processedEmployees: [], // Reset to empty array
          status: "Pending",
        },
      },
      { new: true } // Return the updated document
    );

    // const DeletePayslips = await Payslip.deleteMany({
    //   payrollId: payrollID,
    // });
    // || await PayrollProcess.findOne({payroll_id: id});
    // Return success response
    return NextResponse.json(
      { success: true, data: updatedPayroll},
      { status: 200 }
    );
  } catch (error) {
    // Handle error response
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
