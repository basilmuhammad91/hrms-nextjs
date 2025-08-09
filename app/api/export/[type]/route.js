// 📁 app/api/export/[type]/route.js
import ExcelJS from "exceljs";
import { NextResponse } from "next/server";
import connectDB from "@/utils/dbConnect";
import Payslip from "@/models/Payroll/payslip.models";
import { createACCTemplate } from "@/app/templates/accTemplate";
import { createPayrollTemplate } from "@/app/templates/payrollTemplate";
import { createNPFTemplate } from "@/app/templates/npfTemplate";
import { createP4Template } from "@/app/templates/p4Template";
import { createNPFContributionReport } from "@/app/templates/npfcTemplate";
import { createPaymentTemplate } from "@/app/templates/PaymentTemplate";
// Import PDF templates
import { createACCPDFTemplate } from "@/app/templates/accPDFTemplate";
import { createNPFPDFTemplate } from "@/app/templates/npfPDFTemplate";
import { createP4PDFTemplate } from "@/app/templates/p4PDFTemplate";
import { createNPFContributionPDF } from "@/app/templates/npfcPDFTemplate";
import { createPaymentPDFTemplate } from "@/app/templates/paymentPDFTemplate";
import Employer from "@/models/employer.models";
import Employee from "@/models/Employee/employee.models";
import Setting from "@/models/setting.models";

export async function GET(req, { params }) {
  try {
    await connectDB();
    const { type } = params;
    const { searchParams } = new URL(req.url);
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const format = searchParams.get("format");
    const employerId = searchParams.get("employerId");
    const periodType = searchParams.get("periodType");

    const year = new Date(startDate).getFullYear();
    const month = new Date(endDate).getMonth() + 1;

    // 🔹 Validate "type" early
    if (!type) {
      return NextResponse.json(
        { error: "Export type is missing" },
        { status: 400 }
      );
    }
    if (!startDate || !endDate || !format) {
      return NextResponse.json(
        { error: "Missing required parameters" },
        { status: 400 }
      );
    }

    const aggregatePayslipsByEmployee = (payslips, periodType) => {
      const grouped = {};
      const employeeNames = {};

      payslips.forEach((payslip) => {
        if (
          !employeeNames[payslip.employeeId] ||
          payslip.employeeName.length > employeeNames[payslip.employeeId].length
        ) {
          employeeNames[payslip.employeeId] = payslip.employeeName;
        }
      });

      payslips.forEach((payslip) => {
        const periodKey =
          periodType === "monthly"
            ? `${payslip.monthNo}-${payslip.year}`
            : periodType === "fortnightly"
            ? Math.ceil(payslip.weekNo / 2)
            : payslip.weekNo;

        const key = `${payslip.employeeId}-${periodKey}-${payslip.year}`;

        if (!grouped[key]) {
          grouped[key] = {
            employeeId: payslip.employeeId,
            employeeName: employeeNames[payslip.employeeId],
            npfNumber: payslip.npfNumber,
            employerId: payslip.employerId,
            weekNo: payslip.weekNo,
            monthNo: payslip.monthNo,
            year: payslip.year,
            payrollBreakdown: {
              baseSalary: 0,
              allowances: 0,
              deductions: { paye: 0, npf: 0, acc: 0, total: 0 },
              employerContributions: { npf: 0, acc: 0 },
              netPayable: 0,
              grossPay: 0,
            },
          };
        }

        const entry = grouped[key];
        const breakdown = payslip.payrollBreakdown;

        entry.payrollBreakdown.baseSalary += breakdown.baseSalary;
        entry.payrollBreakdown.allowances += breakdown.allowances;
        entry.payrollBreakdown.deductions.paye += breakdown.deductions.paye;
        entry.payrollBreakdown.deductions.npf += breakdown.deductions.npf;
        entry.payrollBreakdown.deductions.acc += breakdown.deductions.acc;
        entry.payrollBreakdown.deductions.total += breakdown.deductions.total;
        entry.payrollBreakdown.grossPay += breakdown.grossPay;
        entry.payrollBreakdown.employerContributions.npf +=
          breakdown.employerContributions.npf;
        entry.payrollBreakdown.employerContributions.acc +=
          breakdown.employerContributions.acc;
        entry.payrollBreakdown.netPayable += breakdown.netPayable;
      });

      return Object.values(grouped);
    };

    const pay = await Payslip.find({ employerId: employerId });

    const filteredPayslips = pay.filter((payslip) => {
      const startMonth = new Date(startDate).getMonth() + 1;
      return payslip.monthNo === startMonth;
    });

    const aggregatedPayslips = aggregatePayslipsByEmployee(
      filteredPayslips,
      periodType
    );

    const EmployerDetails = await Employer.findOne({ employerId: employerId });
    const npfNumber = await Setting.findOne({ employerId: employerId });

    if(npfNumber) {
      EmployerDetails.npfNumber = npfNumber.company.npfNumber;
      console.log("EmployerDetails", EmployerDetails);
    }

    let employeeDetails = [];
    if (type === "payment") {
      employeeDetails = await Employee.find({ clientId: employerId });
    }

    console.log("YES YES YES");

    // Handle PDF format directly
    if (format === "pdf") {
      const templateData = {
        month,
        year,
        payslips:
          type === "paye" || type === "npfc" || type === "payment"
            ? aggregatedPayslips
            : filteredPayslips,
        periodType,
        EmployerDetails,
        ...(type === "payment" && { employeeDetails }),
      };

      let pdfBuffer;

      if (type === "acc") {
        pdfBuffer = await createACCPDFTemplate(templateData);
      } else if (type === "npf") {
        pdfBuffer = await createNPFPDFTemplate(templateData);
      }else if (type === "paye") {
        pdfBuffer = await createP4PDFTemplate(templateData);
      }else if (type === "npfc") {
        pdfBuffer = await createNPFContributionPDF(templateData);
      }else if (type === "payment") {
        pdfBuffer = await createPaymentPDFTemplate(templateData);
      } else {
        return NextResponse.json(
          { error: "Invalid export type" },
          { status: 400 }
        );
      }

      const response = new NextResponse(pdfBuffer);
      response.headers.set("Content-Type", "application/pdf");
      response.headers.set(
        "Content-Disposition",
        `attachment; filename=${type}-report-${year}-${month}.pdf`
      );
      return response;
    }

    // Handle Excel format
    const workbook = new ExcelJS.Workbook();
    workbook.creator = "Payroll System";
    workbook.created = new Date();

    if (type === "acc") {
      await createACCTemplate(workbook, {
        month,
        year,
        payslips: filteredPayslips,
        periodType,
        EmployerDetails,
      });
    } else if (type === "npf") {
      await createNPFTemplate(workbook, {
        month,
        year,
        payslips: filteredPayslips,
        periodType,
        EmployerDetails,
      });
    } else if (type === "paye") {
      await createP4Template(workbook, {
        month,
        year,
        payslips: aggregatedPayslips,
        periodType,
        EmployerDetails,
      });
    } else if (type === "npfc") {
      await createNPFContributionReport(workbook, {
        month,
        year,
        payslips: aggregatedPayslips,
        periodType,
        EmployerDetails,
      });
    } else if (type === "payment") {
      await createPaymentTemplate(workbook, {
        month,
        year,
        payslips: aggregatedPayslips,
        periodType,
        EmployerDetails,
        employeeDetails,
      });
    } else if (type==="payroll"){
      await createPayrollTemplate(workbook, {
        month,
        year,
        payslips: filteredPayslips,
        periodType,
        EmployerDetails,
        employeeDetails,
      });
    }
    
    else {
      return NextResponse.json(
        { error: "Invalid export type" },
        { status: 400 }
      );
    }

    const response = await getResponse(workbook, format, type, year, month);
    return response;
  } catch (error) {
    console.error(`GET /api/export/${type} error:`, error);
    return NextResponse.json(
      { error: "Failed to generate report" },
      { status: 500 }
    );
  }
}

// Simplified getResponse function - only handles Excel now
async function getResponse(workbook, format, type, year, month) {
  try {
    if (format === "xlsx") {
      const buffer = await workbook.xlsx.writeBuffer();
      const response = new NextResponse(buffer);
      response.headers.set(
        "Content-Type",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      );
      response.headers.set(
        "Content-Disposition",
        `attachment; filename=${type}-report-${year}-${month}.xlsx`
      );
      return response;
    }

    throw new Error(`Unsupported format: ${format}`);
  } catch (error) {
    console.error("Error in getResponse:", error);
    throw error;
  }
}
