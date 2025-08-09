import { NextResponse } from "next/server";
import connectDB from "@/utils/dbConnect";
import Payslip from "@/models/Payroll/payslip.models";
import Employee from "@/models/Employee/employee.models";
import Department from "@/models/Employee/department.models";
import JobTitle from "@/models/Employee/job_title.models";
import Setting from "@/models/setting.models";
import { Resend } from "resend";
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

// Initialize Resend
const resend = new Resend(process.env.RESEND_API_KEY);

export async function GET(req) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const employerId = searchParams.get("employerId");

    const start = new Date(startDate).getTime();
    const payslips = await Payslip.find({ employerId: employerId });

    const filterPayslip = payslips.filter((payslip) => {
      const startMonth = new Date(start).getMonth() + 1;
      const month = payslip.monthNo;
      return month === startMonth;
    });

    console.log("Filtered Payslips:", filterPayslip.length);
    return NextResponse.json(filterPayslip);
  } catch (error) {
    console.error("GET /api/payslips error:", error);
    return NextResponse.json(
      { error: "Failed to fetch payslips" },
      { status: 500 }
    );
  }
}

// Helper function to generate a unique hash for payslip comparison
function generatePayslipHash(payslip) {
  const keyData = {
    employeeId: payslip.employeeId,
    monthNo: payslip.monthNo,
    year: payslip.year || new Date(payslip.payPeriodDetails?.startDate).getFullYear(),
    baseSalary: payslip.payrollBreakdown?.baseSalary,
    netPayable: payslip.payrollBreakdown?.netPayable,
    totalDeductions: payslip.payrollBreakdown?.deductions?.total,
    startDate: payslip.payPeriodDetails?.startDate,
    endDate: payslip.payPeriodDetails?.endDate
  };
  
  return JSON.stringify(keyData);
}

// Helper function to check if payslip already exists
async function checkDuplicatePayslip(payslip) {
  const existingPayslip = await Payslip.findOne({
    employeeId: payslip.employeeId,
    monthNo: payslip.monthNo,
    weekNo: payslip.weekNo,
    year: payslip.year || new Date(payslip.payPeriodDetails?.startDate).getFullYear(),
    employerId: payslip.employerId
  });

  if (!existingPayslip) {
    return { isDuplicate: false, reason: null };
  }

  // Generate hash for detailed comparison
  const newPayslipHash = generatePayslipHash(payslip);
  const existingPayslipHash = generatePayslipHash(existingPayslip);

  if (newPayslipHash === existingPayslipHash) {
    return { 
      isDuplicate: true, 
      reason: 'identical', 
      existingId: existingPayslip._id 
    };
  }

  return { 
    isDuplicate: true, 
    reason: 'different_data', 
    existingId: existingPayslip._id 
  };
}

export async function POST(req) {
  try {
    await connectDB();

    const body = await req.json();
    
    // Handle batch processing if array is provided
    if (Array.isArray(body)) {
      return await processBatchPayslips(body);
    }
    
    // Handle single payslip
    return await processSinglePayslip(body);
  } catch (error) {
    console.error("POST /api/payslips error:", error);
    return NextResponse.json(
      { error: "Failed to process payslip: " + error.message },
      { status: 500 }
    );
  }
}

async function processBatchPayslips(payslips) {
  const results = {
    added: [],
    skipped: [],
    updated: [],
    errors: [],
    summary: {
      total: payslips.length,
      added: 0,
      skipped: 0,
      updated: 0,
      errors: 0
    }
  };

  for (let i = 0; i < payslips.length; i++) {
    const payslip = payslips[i];
    
    try {
      // Check for duplicates
      const duplicateCheck = await checkDuplicatePayslip(payslip);
      
      if (duplicateCheck.isDuplicate) {
        if (duplicateCheck.reason === 'identical') {
          // Skip identical payslip
          results.skipped.push({
            index: i,
            employeeId: payslip.employeeId,
            employeeName: payslip.employeeName,
            reason: 'Identical payslip already exists',
            existingId: duplicateCheck.existingId
          });
          results.summary.skipped++;
          continue;
        } else if (duplicateCheck.reason === 'different_data') {
          // Update existing payslip with new data
          const updateResult = await updateExistingPayslip(duplicateCheck.existingId, payslip);
          results.updated.push({
            index: i,
            employeeId: payslip.employeeId,
            employeeName: payslip.employeeName,
            payslipId: duplicateCheck.existingId,
            emailStatus: updateResult.emailStatus
          });
          results.summary.updated++;
          continue;
        }
      }
      
      // Add new payslip
      const newResult = await processSinglePayslipInternal(payslip);
      results.added.push({
        index: i,
        employeeId: payslip.employeeId,
        employeeName: payslip.employeeName,
        payslipId: newResult.payslip._id,
        emailStatus: newResult.emailStatus
      });
      results.summary.added++;
      
    } catch (error) {
      console.error(`Error processing payslip ${i}:`, error);
      results.errors.push({
        index: i,
        employeeId: payslip.employeeId,
        employeeName: payslip.employeeName,
        error: error.message
      });
      results.summary.errors++;
    }
  }

  return NextResponse.json(results, { status: 200 });
}

async function processSinglePayslip(payslip) {
  // Check for duplicates
  const duplicateCheck = await checkDuplicatePayslip(payslip);
  
  if (duplicateCheck.isDuplicate) {
    if (duplicateCheck.reason === 'identical') {
      return NextResponse.json(
        {
          message: "Payslip already exists with identical data",
          action: "skipped",
          existingId: duplicateCheck.existingId
        },
        { status: 200 }
      );
    } else if (duplicateCheck.reason === 'different_data') {
      // Update existing payslip
      const updateResult = await updateExistingPayslip(duplicateCheck.existingId, payslip);
      return NextResponse.json(
        {
          ...updateResult,
          action: "updated",
          payslipId: duplicateCheck.existingId
        },
        { status: 200 }
      );
    }
  }
  
  // Create new payslip
  const result = await processSinglePayslipInternal(payslip);
  return NextResponse.json(
    {
      ...result,
      action: "created"
    },
    { status: 201 }
  );
}

async function processSinglePayslipInternal(payslip) {
  // Fetch employee details
  const employee = await Employee.findOne({ employeeId: payslip.employeeId });
  const employerSetting = await Setting.findOne({ employerId: payslip.employerId });
  console.log("Employer Setting:", employerSetting);

  if (!employee) {
    throw new Error("Employee not found");
  }

  const department = await Department.findOne({ _id: employee.department });
  const jobTitle = await JobTitle.findOne({ _id: employee.jobTitle });

  // Get employee email and details
  let employeeEmail = payslip.employeeEmail || employee.emailAddress;
  let employeeDepartment = department?.department || "N/A";
  let employeePosition = jobTitle?.job_title || "N/A";


  if (!employeeEmail) {
    throw new Error("Employee email not found");
  }

  console.log("Processing payslip for:", employeeEmail);

  let emailResult = null;
  let emailSent = false;

  try {
    emailResult = await sendPayslipEmail(
      employeeEmail,
      payslip,
      employeeDepartment,
      employeePosition,
      employerSetting
    );
    console.log("Email sent successfully:", emailResult.id);
    emailSent = true;
  } catch (emailError) {
    console.error("Email sending failed:", emailError);
    // continue, but save with emailSent: false
  }

  // Save to database regardless of email status
  const newPayslip = new Payslip({
    ...payslip,
    emailSent,
    emailId: emailResult?.id || null,
    emailSentAt: emailSent ? new Date() : null,
  });
  await newPayslip.save();

  return {
    payslip: newPayslip,
    emailStatus: emailSent ? "sent" : "not_sent",
    emailId: emailResult?.id || null,
    message: emailSent
      ? "Payslip created and email sent successfully"
      : "Payslip created, but email sending failed",
  };
}

async function updateExistingPayslip(payslipId, updateData) {
  // Get employee details for email
  const existingPayslip = await Payslip.findById(payslipId);
  const employee = await Employee.findOne({
    employeeId: existingPayslip.employeeId,
  });

  const department = await Department.findOne({ _id: employee.department });
  const jobTitle = await JobTitle.findOne({ _id: employee.jobTitle });

  let employeeEmail = existingPayslip.employeeEmail || employee.emailAddress;
  let employeeDepartment = department?.department || "N/A";
  let employeePosition = jobTitle?.job_title || "N/A";

  // Prepare updated payslip data
  const updatedPayslipData = { ...existingPayslip.toObject(), ...updateData };

  console.log("Updating payslip for:", employeeEmail);

  let emailResult = null;
  let emailSent = false;

  try {
    emailResult = await sendPayslipEmail(
      employeeEmail,
      updatedPayslipData,
      employeeDepartment,
      employeePosition,

    );
    console.log("Updated payslip email sent successfully:", emailResult.id);
    emailSent = true;
  } catch (emailError) {
    console.error("Email sending failed during update:", emailError);
  }

  // Update database
  const updatedPayslip = await Payslip.findByIdAndUpdate(
    payslipId,
    {
      ...updateData,
      emailSent,
      emailId: emailResult?.id || null,
      emailSentAt: emailSent ? new Date() : null,
      updatedAt: new Date(),
    },
    { new: true }
  );

  return {
    payslip: updatedPayslip,
    emailStatus: emailSent ? "sent" : "not_sent",
    emailId: emailResult?.id || null,
    message: emailSent
      ? "Payslip updated and email sent successfully"
      : "Payslip updated, but email sending failed",
  };
}

// PUT endpoint for updating payslips
export async function PUT(req) {
  try {
    await connectDB();

    const body = await req.json();
    const { payslipId, ...updateData } = body;

    if (!payslipId) {
      return NextResponse.json(
        { error: "Payslip ID is required" },
        { status: 400 }
      );
    }

    const result = await updateExistingPayslip(payslipId, updateData);
    
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("PUT /api/payslips error:", error);
    return NextResponse.json(
      { error: "Failed to update payslip: " + error.message },
      { status: 500 }
    );
  }
}

// Function to generate PDF using pdf-lib (identical design to previous Puppeteer version)
async function generatePayslipPDF(payslip, employeeDepartment, employeePosition,employerSetting) {
  console.log("Generating PDF for payslip:", new Date(payslip.payPeriodDetails.startDate));

  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595, 842]); // A4 size
  const { width, height } = page.getSize();
  
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  
  let yPosition = height - 60; // Start from top with proper margin
  const leftMargin = 40;
  const rightMargin = width - 40;

  // Helper function to draw text
  const drawText = (text, x, y, options = {}) => {
    page.drawText(text, {
      x,
      y,
      size: options.size || 12,
      font: options.bold ? boldFont : font,
      color: options.color || rgb(0, 0, 0),
    });
  };

  // Helper function to draw rectangle (for logo placeholder)
  const drawRect = (x, y, width, height, options = {}) => {
    page.drawRectangle({
      x,
      y,
      width,
      height,
      borderColor: options.borderColor || rgb(0.8, 0.8, 0.8),
      borderWidth: options.borderWidth || 2,
      color: options.color || rgb(0.94, 0.94, 0.94),
    });
  };

  // Helper function to draw line
  const drawLine = (x1, y1, x2, y2, thickness = 1) => {
    page.drawLine({
      start: { x: x1, y: y1 },
      end: { x: x2, y: y2 },
      thickness: thickness,
      color: rgb(0, 0, 0),
    });
  };

  // Company Header Section (identical to HTML version)
  const logoX = leftMargin; // Center the header section
  const logoY = yPosition - 100;
  const logoWidth = 100;
  const logoHeight = 100;
  
  // Draw logo placeholder
  drawRect(logoX, logoY, logoWidth, logoHeight);
  drawText('LOGO', logoX + 35, logoY + 45, { size: 12, color: rgb(0.4, 0.4, 0.4) });

   console.log("Employer Setting:", employerSetting.company.name.trim().split(/\s+/)[0]);
  
  // Company name and details (positioned next to logo)
  const textX = logoX + logoWidth + 16;
  drawText(`${employerSetting.company.name.trim().split(/\s+/)[0]}`, textX, logoY + 80, { bold: true, size: 32 });
  drawText(`${employerSetting.company.name.trim().split(/\s+/).slice(1)}`, textX + 150, logoY + 80, { bold: true, size: 20 });
  
  drawText(employerSetting.company.address, textX, logoY + 55, { size: 12 });
  drawText(`T: ${employerSetting.company.phone} | E: ${employerSetting.company.email}`, textX, logoY + 35, { size: 12 });

  yPosition = logoY - 40;

  // PAYSLIP Title
  drawText('PAYSLIP', leftMargin, yPosition, { bold: true, size: 24 });
  yPosition -= 40;

  // Employee Details Section
  drawText(`Employee: ${payslip.employeeName}`, leftMargin, yPosition, { bold: true, size: 12 });
  yPosition -= 20;
  drawText(`Employee ID: ${payslip.employeeId}`, leftMargin, yPosition, { size: 12 });
  yPosition -= 20;
  drawText(`Position: ${employeePosition}`, leftMargin, yPosition, { size: 12 });
  yPosition -= 20;
  drawText(`Department: ${employeeDepartment}`, leftMargin, yPosition, { size: 12 });
  yPosition -= 30;

  // Pay Period Details
  const startDate = new Date(payslip.payPeriodDetails.startDate).toLocaleDateString();
  const endDate = new Date(payslip.payPeriodDetails.endDate).toLocaleDateString();
  drawText(`Period: ${startDate} - ${endDate}`, leftMargin, yPosition, { bold: true, size: 12 });
  yPosition -= 20;
  drawText(`Pay Day: ${new Date(payslip.createdAt || new Date()).toLocaleDateString()}`, leftMargin, yPosition, { bold: true, size: 12 });
  yPosition -= 40;

  // Table Section - Headers with exact column positioning
  const tableHeaderY = yPosition;
  const col1X = leftMargin;        // Payments
  const col2X = leftMargin + 80;   // Hours  
  const col3X = leftMargin + 130;  // Rate
  const col4X = leftMargin + 180;  // Value
  const col5X = leftMargin + 240;  // Deductions
  const col6X = leftMargin + 320;  // Reference
  const col7X = leftMargin + 400;  // Value

  // Draw header background (light gray)
  drawRect(leftMargin - 5, yPosition - 5, rightMargin - leftMargin + 10, 20, { 
    color: rgb(0.97, 0.98, 0.99), 
    borderColor: rgb(0.9, 0.9, 0.9),
    borderWidth: 1 
  });

  // Table Headers
  drawText('Payments', col1X, yPosition, { bold: true, size: 11 });
  drawText(`${payslip.payType === "SALARY" ? "D / H" : "Hours"}`, col2X, yPosition, { bold: true, size:11 });
  drawText('Rate', col3X, yPosition, { bold: true, size: 11 });
  drawText('Value', col4X, yPosition, { bold: true, size: 11 });
  drawText('Deductions', col5X, yPosition, { bold: true, size: 11 });
  drawText('Reference', col6X, yPosition, { bold: true, size: 11 });
  drawText('Value', col7X, yPosition, { bold: true, size: 11 });
  
  yPosition -= 25;

  // Table Data Rows (exact match to HTML table)
  const tableRows = [
    {
      payments: "Normal Time",
      hours: `${payslip.payType=== "SALARY" ? ((payslip.workDetails.numberOfDays?.toString() || '0')+ "/" +(payslip.workDetails.totalWorkHours?.toString() || '0')) : (payslip.workDetails.totalWorkHours?.toString() || '0')}`,
      rate: formatCurrency(payslip.workDetails.hourlyRate),
      value: formatCurrency(payslip.payrollBreakdown.grossPay),
      deductions: 'SNPF',
      reference: payslip.npfNumber || '',
      deductionValue: formatCurrency(payslip.payrollBreakdown.deductions.npf)
    },
    {
      payments: 'Overtime',
      hours: payslip.workDetails.overtimeHours > 0 ? payslip.workDetails.overtimeHours.toString() : '-',
      rate: payslip.workDetails.overtimeHours > 0 ? formatCurrency(payslip.workDetails.overtimeRate) : '-',
      value: payslip.workDetails.overtimeHours > 0 ? formatCurrency(payslip.payrollBreakdown.overtimePay) : '-',
      deductions: 'ACC',
      reference: '',
      deductionValue: formatCurrency(payslip.payrollBreakdown.deductions.acc)
    },
    {
      payments: 'Double Time',
      hours: payslip.workDetails.doubleTimeHours ? payslip.workDetails.doubleTimeHours.toString() : '-',
      rate: payslip.workDetails.doubleTimeRate ? formatCurrency(payslip.workDetails.doubleTimeRate) : '-',
      value: payslip.payrollBreakdown.doubleTimePay ? formatCurrency(payslip.payrollBreakdown.doubleTimePay) : '-',
      deductions: 'PAYE',
      reference: '',
      deductionValue: formatCurrency(payslip.payrollBreakdown.deductions.paye)
    },
    {
      payments: 'Allowances',
      hours: '',
      rate: '',
      value: (payslip.payrollBreakdown.allowances || 0) + (payslip.payrollBreakdown.taxableAllowances || 0) + (payslip.payrollBreakdown.nonTaxableAllowances || 0) > 0 
             ? formatCurrency((payslip.payrollBreakdown.allowances || 0) + (payslip.payrollBreakdown.taxableAllowances || 0) + (payslip.payrollBreakdown.nonTaxableAllowances || 0)) 
             : '-',
      deductions: '',
      reference: '',
      deductionValue: ''
    }
  ];

  // Add other deductions row if exists
  if (payslip.payrollBreakdown.deductions.other > 0) {
    tableRows.push({
      payments: '',
      hours: '',
      rate: '',
      value: '',
      deductions: 'Other Deductions',
      reference: '',
      deductionValue: formatCurrency(payslip.payrollBreakdown.deductions.other)
    });
  }

  // Draw table rows
  tableRows.forEach((row, index) => {
    // Alternate row background (very light gray for even rows)
    if (index % 2 === 0) {
      drawRect(leftMargin - 5, yPosition - 2, rightMargin - leftMargin + 10, 16, { 
        color: rgb(0.99, 0.99, 0.99), 
        borderColor: rgb(1, 1, 1),
        borderWidth: 0 
      });
    }

    // Draw row data
    drawText(row.payments, col1X, yPosition, { size: 10 });
    drawText(row.hours, col2X, yPosition, { size: 10 });
    drawText(row.rate, col3X, yPosition, { size: 10 });
    drawText(row.value, col4X, yPosition, { size: 10 });
    drawText(row.deductions, col5X, yPosition, { size: 10 });
    drawText(row.reference, col6X, yPosition, { size: 10 });
    drawText(row.deductionValue, col7X, yPosition, { size: 10 });
    
    yPosition -= 16;
  });

  // Totals Row (with line above)
  yPosition -= 5;
  drawLine(leftMargin, yPosition + 15, rightMargin, yPosition + 15, 1);
  

  drawText(formatCurrency(payslip.payrollBreakdown.grossPay), col4X, yPosition, { bold: true, size: 10 });
  drawText(formatCurrency(payslip.payrollBreakdown.deductions.total), col7X, yPosition, { bold: true, size: 10 });

  yPosition -= 40;

  // Net Pay Section (matching HTML styling)
  drawText('Net Pay', leftMargin, yPosition, { bold: true, size: 18 });
  drawText(formatCurrency(payslip.payrollBreakdown.netPayable), rightMargin - 80, yPosition, { bold: true, size: 20 });

  yPosition -= 40;

  // Leave Balances Section (matching HTML design exactly)
  if (payslip.leaveBalances && payslip.leaveBalances.length > 0) {
    // Draw top border line
    drawLine(leftMargin, yPosition + 15, leftMargin + 250, yPosition + 15, 1);
    
    yPosition -= 10;
    
    // Leave Balances header
    drawText('Leave Balances', leftMargin, yPosition, { bold: true, size: 12 });
    drawText('Total', leftMargin + 200, yPosition, { bold: true, size: 12 });
    
    yPosition -= 20;
    
    // Leave items
    payslip.leaveBalances.forEach(lb => {
      const leaveType = payslip.leaves?.find(l => l._id === lb.leaveId)?.leave || 'Leave Type';
      drawText(leaveType, leftMargin, yPosition, { size: 11 });
      drawText((lb.available || 0).toString(), leftMargin + 200, yPosition, { size: 11 });
      yPosition -= 16;
    });
  } else {
    // Draw top border line even if no leave balances
    drawLine(leftMargin, yPosition + 15, leftMargin + 250, yPosition + 15, 1);
    yPosition -= 10;
    drawText('Leave Balances', leftMargin, yPosition, { bold: true, size: 12 });
    drawText('Total', leftMargin + 200, yPosition, { bold: true, size: 12 });
    yPosition -= 20;
    drawText('No leave balances available', leftMargin, yPosition, { size: 11 });
  }

  const pdfBytes = await pdfDoc.save();
  return pdfBytes;
}


// Function to send the email using Resend
async function sendPayslipEmail(employeeEmail, payslip, employeeDepartment, employeePosition, employerSetting) {
  try {
    if (!process.env.RESEND_API_KEY) {
      throw new Error("RESEND_API_KEY is not configured");
    }

    console.log("Generating PDF for email...");
    // Generate PDF file
    const pdfBuffer = await generatePayslipPDF(payslip, employeeDepartment, employeePosition, employerSetting);

    // Format dates for email
    const startDate = new Date(payslip.payPeriodDetails.startDate).toLocaleDateString();
    const endDate = new Date(payslip.payPeriodDetails.endDate).toLocaleDateString();

    // Convert to base64 for email attachment
    const base64Content = Buffer.from(pdfBuffer).toString('base64');
    
    console.log("PDF Buffer size:", pdfBuffer.length, "bytes");
    console.log("Base64 size:", base64Content.length, "characters");

    const emailData = {
      from: `${process.env.COMPANY_NAME || "DUMOPAY"} Payroll <${process.env.RESEND_FROM_EMAIL || "info@dumopay.com"}>`,
      to: [employeeEmail],
      subject: `Your Payslip for ${startDate} - ${endDate}`,
      html: generatePayslipHtml(payslip, startDate, endDate),
      attachments: [
        {
          filename: `Payslip_${payslip.employeeName}_${endDate.replace(/\//g, "-")}.pdf`,
          content: base64Content,
          content_type: 'application/pdf'
        },
      ],
    };

    console.log("Sending email via Resend to:", employeeEmail);
    const emailResult = await resend.emails.send(emailData);

    if (emailResult.error) {
      console.error("Resend API error:", emailResult.error);
      throw new Error(`Resend API error: ${emailResult.error.message}`);
    }

    console.log("Payslip email sent successfully via Resend, Email ID:", emailResult.data.id);
    return emailResult.data;
  } catch (error) {
    console.error("Error sending payslip email via Resend:", error);
    throw new Error(`Failed to send email: ${error.message}`);
  }
}

// Helper function to generate HTML email content
function generatePayslipHtml(payslip, startDate, endDate) {

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; color: #333; line-height: 1.6; }
        .container { width: 100%; max-width: 600px; margin: 0 auto; }
        .header { background-color: #f8f9fa; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .footer { font-size: 12px; text-align: center; margin-top: 30px; color: #666; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        th, td { padding: 12px; text-align: left; }
        th { background-color: #f8f9fa; }
        .highlight { font-weight: bold; color: #0056b3; }
        .total-row { font-weight: bold; border-top: 1px solid #ddd; }
        .success { color: #28a745; font-weight: bold; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h2>${process.env.COMPANY_NAME || "BRAVOS LIMITED"} Payroll</h2>
          <p>Pay Period: ${startDate} to ${endDate}</p>
        </div>
        
        <div class="content">
          <p>Dear ${payslip.employeeName},</p>
          
          <p>Please find attached your payslip for the period <strong>${startDate}</strong> to <strong>${endDate}</strong>.</p>
          
          <h3>Payslip Summary</h3>
          
          <table>
            <tr>
              <th>Description</th>
              <th>Amount</th>
            </tr>
            <tr>
              <td>Gross Pay</td>
              <td>${formatCurrency(payslip.payrollBreakdown.grossPay)}</td>
            </tr>
            <tr>
              <td>Total Deductions</td>
              <td>${formatCurrency(payslip.payrollBreakdown.deductions.total)}</td>
            </tr>
            <tr class="total-row">
              <td>Net Pay</td>
              <td class="highlight">${formatCurrency(payslip.payrollBreakdown.netPayable)}</td>
            </tr>
          </table>
          
          <p>Your detailed payslip is attached to this email as a PDF file.</p>
          
          <p>If you have any questions regarding your payslip, please contact the HR department.</p>
          
          <p class="success">✓ This payslip has been successfully processed and delivered via secure email.</p>
          
          <p><em>This is an automatically generated email. Please do not reply directly to this message.</em></p>
        </div>
        
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} ${process.env.COMPANY_NAME || "BRAVOS LIMITED"}. All rights reserved.</p>
          <p>This email and any attachments are confidential and intended solely for the use of the individual or entity to whom they are addressed.</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

// Helper function to format currency
const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(amount || 0);
};