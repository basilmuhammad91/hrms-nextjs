// 📁 app/templates/PaymentTemplate.js
import ExcelJS from "exceljs";

export async function createPaymentTemplate(
  workbook,
  { month, year, payslips, periodType, EmployerDetails, employeeDetails }
) {
  const worksheet = workbook.addWorksheet("Payment Details", {
    properties: { tabColor: { argb: "FFC0000" } },
    pageSetup: { paperSize: 9, orientation: "landscape" },
  });

  // Set column widths
  worksheet.columns = [
    { header: "Employee", key: "employeeName", width: 25 },
    { header: "Payment Method", key: "paymentMethod", width: 12 },
    { header: "Bank Name", key: "bankName", width: 20 },
    { header: "Account Number", key: "accountNo", width: 25 },
    { header: "Account Type", key: "accountType", width: 25 },
    { header: "Net Amount", key: "netAmount", width: 15 },
    { header: "Rounded Amount", key: "roundedAmount", width: 15 },
  ];

  // Title
  worksheet.mergeCells("A1:G1");
  const titleCell = worksheet.getCell("A1");
  titleCell.value = "EMPLOYEE PAYMENT DETAILS";
  titleCell.font = { bold: true, size: 14 };
  titleCell.alignment = { horizontal: "center" };

  // Employer Details
  worksheet.getCell("A3").value = "Employer:";
  worksheet.getCell("B3").value = EmployerDetails.npfNumber || "N/A";
  worksheet.getCell("A4").value = "Name:";
  worksheet.getCell("B4").value = (
    EmployerDetails.businessName || "N/A"
  ).toUpperCase();
  worksheet.getCell("A5").value = "Address:";
  worksheet.getCell("B5").value = (
    EmployerDetails.address || "N/A"
  ).toUpperCase();
  worksheet.getCell("A6").value = "Contact:";
  worksheet.getCell("B6").value =
    `${EmployerDetails.cpFirstName || ""} ${
      EmployerDetails.cpMiddleName || ""
    } ${EmployerDetails.cpSurname || ""}`
      .toUpperCase()
      .trim() || "N/A";

  // Payment Period
  worksheet.mergeCells("A8:G8");
  const periodCell = worksheet.getCell("A8");
  periodCell.value = `PAYMENT DETAILS - ${
    periodType === "monthly"
      ? "Month"
      : periodType === "fortnightly"
      ? "Fortnight"
      : "Week"
  }: ${month}-${year}`;
  periodCell.font = { bold: true };
  periodCell.alignment = { horizontal: "center" };

  // Header Row
  worksheet.getCell("A10").value = "Employee";
  worksheet.getCell("A10").font = { bold: true };

  worksheet.mergeCells("B10:E10");
  const paymentMethodCell = worksheet.getCell("B10");
  paymentMethodCell.value = "Payment Method";
  paymentMethodCell.font = { bold: true };
  paymentMethodCell.alignment = { horizontal: "center" };

  worksheet.getCell("F10").value = "Net Amount";
  worksheet.getCell("F10").font = { bold: true };
  worksheet.getCell("G10").value = "Rounded Amount";
  worksheet.getCell("G10").font = { bold: true };

  // Apply borders and alignment to header row
  worksheet.getRow(10).eachCell((cell, colNumber) => {
    if ([1, 2, 3, 4, 5, 6, 7].includes(colNumber)) {
      cell.border = {
        top: { style: "thin" },
        left: { style: "thin" },
        bottom: { style: "thin" },
        right: { style: "thin" },
      };
      cell.alignment = { horizontal: "center" };
    }
  });

  // Add employee data starting from row 11
  let currentRow = 11;
  const organizedPayslips = organizePayslips(payslips, employeeDetails);

  organizedPayslips.forEach((employee) => {
    console.log(employee.paymentMethod);
    const isCash = employee.paymentMethod === "CASH";
    const rowData = [
      employee.employeeName,
      isCash ? "CASH" : "EFT",
      isCash ? "" : employee.bankName,
      isCash ? "" : employee.accountNumber,
      isCash ? "" : employee.accountType,
      employee.netAmount.toFixed(2),
      employee.roundedAmount.toFixed(2),
    ];

    const row = worksheet.addRow(rowData);

    // Apply borders and formatting
    row.eachCell((cell, colNumber) => {
      if ([1, 2, 3, 4, 5, 6, 7].includes(colNumber)) {
        cell.border = {
          top: { style: "thin" },
          left: { style: "thin" },
          bottom: { style: "thin" },
          right: { style: "thin" },
        };
      }
      if (colNumber === 6 || colNumber === 7) {
        cell.numFmt = "$#,##0.00";
        cell.alignment = { horizontal: "right" };
      } else {
        cell.alignment = { horizontal: "center" };
      }
    });

    currentRow++;
  });

  // TOTAL Row
  const totalNetAmount = organizedPayslips
    .reduce((sum, emp) => sum + emp.netAmount, 0)
    .toFixed(2);
  const totalRoundedAmount = organizedPayslips
    .reduce((sum, emp) => sum + emp.roundedAmount, 0)
    .toFixed(2);
  const totalRow = worksheet.addRow([
    "GRAND TOTAL",
    "",
    "",
    "",
    "",
    totalNetAmount,
    totalRoundedAmount,
  ]);

  totalRow.eachCell((cell, colNumber) => {
    if ([1, 2, 3, 4, 5, 6, 7].includes(colNumber)) {
      cell.font = { bold: true };
      cell.border = {
        top: { style: "thin" },
        left: { style: "thin" },
        bottom: { style: "thin" },
        right: { style: "thin" },
      };
    }
    if (colNumber === 6 || colNumber === 7) {
      cell.numFmt = "$#,##0.00";
      cell.alignment = { horizontal: "right" };
    } else {
      cell.alignment = { horizontal: "center" };
    }
  });

  return worksheet;
}

// Helper Function
function organizePayslips(payslips, employeeDetails) {
  // Create a Map to aggregate payslips by employeeId
  const employeePaymentsMap = new Map();

  payslips.forEach((payslip) => {
    const employee =
      employeeDetails.find((emp) => emp.employeeId === payslip.employeeId) ||
      {};

      console.log(employee)
    const employeeId = payslip.employeeId;
    const paymentMethod = employee.paymentMethod || "CASH"; // Fallback to CASH
    const isCash = paymentMethod === "CASH";

    if (!employeePaymentsMap.has(employeeId)) {
      employeePaymentsMap.set(employeeId, {
        employeeId: employeeId,
        employeeName:
          `${employee.firstName || ""} ${employee.middleName || ""}`.trim() ||
          payslip.employeeName,
        paymentMethod: paymentMethod,
        bankName: isCash ? "" : employee.bankName || "N/A",
        accountNumber: isCash ? "" : employee.accountNumber || "N/A",
        accountType: isCash ? "" : employee.accountName || "Savings",
        netAmount: 0,
        roundedAmount: 0,
      });
    }

    const entry = employeePaymentsMap.get(employeeId);
    entry.netAmount += payslip.payrollBreakdown.netPayable || 0;
    entry.roundedAmount = Math.round(entry.netAmount);
  });

  const employeePayments = Array.from(employeePaymentsMap.values());

  // Sort: Cash payments first, then EFT
  employeePayments.sort((a, b) => {
    if (a.paymentMethod === "CASH" && b.paymentMethod !== "CASH") return -1;
    if (a.paymentMethod !== "CASH" && b.paymentMethod === "CASH") return 1;
    return 0;
  });

  return employeePayments;
}
