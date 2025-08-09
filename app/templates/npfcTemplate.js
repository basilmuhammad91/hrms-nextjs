import ExcelJS from "exceljs";

/**
 * Creates an NPF Contribution template as an Excel worksheet with actual calculated values
 * @param {Object} workbook - ExcelJS workbook object
 * @param {string} month - Month of the period
 * @param {string} year - Year of the period
 * @param {Array} payslips - Array of payslip documents
 * @param {string} periodType - Payment frequency (monthly, fortnightly, weekly)
 * @param {Object} EmployerDetails - Employer information
 * @returns {Object} The created worksheet
 */
export async function createNPFContributionReport(
  workbook,
  { month, year, payslips, periodType, EmployerDetails }
) {
  // Create worksheet
  const worksheet = workbook.addWorksheet("NPF Contribution", {
    properties: { tabColor: { argb: "FFC0000" } },
  });

  // Set column widths
  worksheet.columns = [
    { width: 35 }, // NPF #
    { width: 25 }, // EMPLOYEE NAME
    { width: 22 }, // TRANSACTION TYPE
    { width: 16 }, // Employee 1
    { width: 12 }, // Employer 1
    { width: 12 }, // Employee 2
    { width: 12 }, // Employer 2
    { width: 12 }, // Employee 3
    { width: 12 }, // Employer 3
    { width: 12 }, // Employee 4
    { width: 12 }, // Employer 4
    { width: 12 }, // Employee 5
    { width: 12 }, // Employer 5
    { width: 12 }, // TOTAL
  ];

  // Title - SAMOA NATIONAL PROVIDENT FUND
  const titleRow = worksheet.addRow(["SAMOA NATIONAL PROVIDENT FUND"]);
  titleRow.font = { bold: true, size: 16 };
  worksheet.mergeCells(`A1:H1`);
  titleRow.alignment = { horizontal: "center" };

  // Employer Details section
  worksheet.addRow(["Employer Details", ""]);
  worksheet.getCell("A2").font = { bold: true };
  worksheet.getCell("B2").font = { bold: true };

  // Employer information
  const employerFields = [
    ["EMPLOYER NUMBER", EmployerDetails.npfNumber || ""],
    ["EMPLOYER NAME", (EmployerDetails.businessName || "").toUpperCase()],
    ["EMAIL/ADDRESS", (EmployerDetails.address || "").toUpperCase()],
    ["TELEPHONE", EmployerDetails.phone || ""],
    [
      "CONTACT",
      `${EmployerDetails.cpFirstName || ""} ${
        EmployerDetails.cpMiddleName || ""
      } ${EmployerDetails.cpSurname || ""}`.toUpperCase(),
    ],
  ];

  employerFields.forEach((field, index) => {
    const row = worksheet.addRow(field);
    worksheet.getCell(`A${3 + index}`);
  });

  worksheet.getCell("A2").border = {
    top: { style: "thin" },
    left: { style: "thin" },
  };
  worksheet.getCell("A3").border = { left: { style: "thin" } };
  worksheet.getCell("A4").border = { left: { style: "thin" } };
  worksheet.getCell("A5").border = { left: { style: "thin" } };
  worksheet.getCell("A6").border = { left: { style: "thin" } };
  worksheet.getCell("A7").border = { left: { style: "thin" } };
  worksheet.getCell("A7").border = {
    bottom: { style: "thin" },
    left: { style: "thin" },
  };

  worksheet.getCell("B2").border = {
    top: { style: "thin" },
    right: { style: "thin" },
  };
  worksheet.getCell("B3").border = { right: { style: "thin" } };
  worksheet.getCell("B4").border = { right: { style: "thin" } };
  worksheet.getCell("B5").border = { right: { style: "thin" } };
  worksheet.getCell("B6").border = { right: { style: "thin" } };
  worksheet.getCell("B7").border = { right: { style: "thin" } };
  worksheet.getCell("B7").border = {
    bottom: { style: "thin" },
    right: { style: "thin" },
  };

  // Add a space
  worksheet.addRow([]);

  // Contribution Schedule section
  worksheet.addRow(["Contribution Schedule", ""]);
  worksheet.getCell("A9").font = { bold: true };
  worksheet.getCell("B9").font = { bold: true };

  // Period details
  const startOfMonth = new Date(year, month - 1, 1);
  const endOfMonth = new Date(year, month, 0);

  // Calculate payments total
  const paymentsTotal = calculatePaymentsTotal(payslips);

  const periodDetails = [
    ["Period Start", formatDate(startOfMonth)],
    ["Period End", formatDate(endOfMonth)],
    [
      "Schedule Frequency",
      periodType.charAt(0).toUpperCase() + periodType.slice(1),
    ],
    ["Payments Total", paymentsTotal.toFixed(2)],
  ];

  periodDetails.forEach((detail, index) => {
    const row = worksheet.addRow(detail);
    worksheet.getCell(`A${10 + index}`);
  });

  worksheet.getCell("A9").border = {
    top: { style: "thin" },
    left: { style: "thin" },
  };
  worksheet.getCell("A10").border = { left: { style: "thin" } };
  worksheet.getCell("A11").border = { left: { style: "thin" } };
  worksheet.getCell("A12").border = { left: { style: "thin" } };
  worksheet.getCell("A13").border = {
    bottom: { style: "thin" },
    left: { style: "thin" },
  };

  worksheet.getCell("B9").border = {
    top: { style: "thin" },
    right: { style: "thin" },
  };
  worksheet.getCell("B10").border = { right: { style: "thin" } };
  worksheet.getCell("B11").border = { right: { style: "thin" } };
  worksheet.getCell("B12").border = { right: { style: "thin" } };
  worksheet.getCell("B13").border = {
    bottom: { style: "thin" },
    right: { style: "thin" },
  };

  // Add a space
  worksheet.addRow([]);

  // Contributions header
  const contributionsHeaderRow = worksheet.addRow([
    "CONTRIBUTIONS FOR PAY PERIOD ENDING",
  ]);
  worksheet.mergeCells(`D15:F15`);
  worksheet.getCell("D15").border = {
    top: { style: "thin" },
    right: { style: "thin" },
  };
  contributionsHeaderRow.getCell(3).alignment = { horizontal: "center" };
  contributionsHeaderRow.getCell(3).font = { bold: true };

  // Headers for the contribution table
  const headers = [
    "NPF #",
    "EMPLOYEE NAME",
    "TRANSACTION TYPE",
    "Employee",
    "Employer",
    "Employee",
    "Employer",
    "Employee",
    "Employer",
    "Employee",
    "Employer",
    "Employee",
    "Employer",
    "TOTAL",
  ];

  const headerRow = worksheet.addRow(headers);
  headerRow.eachCell((cell) => {
    cell.font = { bold: true };
    cell.border = {
      top: { style: "thin" },
      left: { style: "thin" },
      bottom: { style: "thin" },
      right: { style: "thin" },
    };
    cell.alignment = { horizontal: "center", vertical: "middle" };
  });

  // Process payslips and organize by periods
  const processedData = processPayslipsForNPF(payslips, periodType);

  // Add employee contribution rows
  let rowIndex = 18;
  let totalEmployeeContributions = [0, 0, 0, 0, 0];
  let totalEmployerContributions = [0, 0, 0, 0, 0];
  let overallTotal = 0;

  for (const employee of processedData.employees) {
    const rowValues = [employee.npfNumber, employee.name, "Compulsory"];

    let employeeTotal = 0;

    // Add employee and employer contributions for each period
    for (let i = 0; i < 5; i++) {
      const employeeContrib = employee.periods[i]?.employeeContribution || 0;
      const employerContrib = employee.periods[i]?.employerContribution || 0;

      rowValues.push(employeeContrib === 0 ? "" : employeeContrib.toFixed(2));
      rowValues.push(employerContrib === 0 ? "" : employerContrib.toFixed(2));

      // Update totals
      totalEmployeeContributions[i] += employeeContrib;
      totalEmployerContributions[i] += employerContrib;
      employeeTotal += employeeContrib + employerContrib;
    }

    // Add total for this employee
    rowValues.push(employeeTotal.toFixed(2));
    overallTotal += employeeTotal;

    const row = worksheet.addRow(rowValues);

    row.eachCell((cell) => {
      // cell.border = {
      //   top: { style: 'thin' },
      //   left: { style: 'thin' },
      //   bottom: { style: 'thin' },
      //   right: { style: 'thin' }
      // };

      // Format numbers
      if (typeof cell.value === "string" && !isNaN(parseFloat(cell.value))) {
        cell.numFmt = "#,##0.00";
        cell.alignment = { horizontal: "right" };
      }
    });

    rowIndex++;
  }

  // Total compulsory row
  const totalCompulsoryValues = ["TOTAL COMPULSORY", "", ""];

  // Add period totals
  for (let i = 0; i < 5; i++) {
    totalCompulsoryValues.push(totalEmployeeContributions[i].toFixed(2));
    totalCompulsoryValues.push(totalEmployerContributions[i].toFixed(2));
  }

  // Add grand total
  totalCompulsoryValues.push(overallTotal.toFixed(2));

  const totalCompulsoryRow = worksheet.addRow(totalCompulsoryValues);
  totalCompulsoryRow.getCell(1).font = { bold: true };
  totalCompulsoryRow.getCell(14).font = { bold: true };

  // Format the total row
  totalCompulsoryRow.eachCell((cell, colNumber) => {
    if (colNumber >= 4) {
      cell.numFmt = "#,##0.00";
      cell.alignment = { horizontal: "right" };
      cell.font = { bold: true };
    }

    // cell.border = {
    //   top: { style: 'thin' },
    //   left: { style: 'thin' },
    //   bottom: { style: 'thin' },
    //   right: { style: 'thin' }
    // };
  });

  // Add space
  worksheet.addRow([]);
  rowIndex++;

  // Loan Repayments section
  const loanRow = worksheet.addRow(["Loan Repayments", "", "SL"]);
  loanRow.getCell(1).font = { bold: true };
  rowIndex++;

  // Total loan repayments
  const totalLoanRow = worksheet.addRow(["TOTAL LOAN REPAYMENTS"]);
  totalLoanRow.getCell(1).font = { bold: true };
  rowIndex++;

  // Add space
  worksheet.addRow([]);
  rowIndex++;

  // Voluntary payments section - Add if there are any
  if (processedData.voluntaryPayments.length > 0) {
    const voluntaryRow = worksheet.addRow([
      "Voluntary payments",
      "",
      "Voluntary-Self",
    ]);
    voluntaryRow.getCell(1).font = { bold: true };
    rowIndex++;

    let totalVoluntary = 0;

    // Add each voluntary payment
    processedData.voluntaryPayments.forEach((payment) => {
      worksheet.addRow([
        payment.npfNumber,
        payment.name,
        "",
        payment.amount.toFixed(2),
      ]);
      totalVoluntary += payment.amount;
      rowIndex++;
    });

    // Total voluntary payments
    const totalVoluntaryRow = worksheet.addRow([
      "TOTAL VOLUNTARY PAYMENTS",
      "",
      "",
      totalVoluntary.toFixed(2),
    ]);
    totalVoluntaryRow.getCell(1).font = { bold: true };
    totalVoluntaryRow.getCell(4).numFmt = "#,##0.00";
    totalVoluntaryRow.getCell(4).alignment = { horizontal: "right" };
  } else {
    // No voluntary payments
    const voluntaryRow = worksheet.addRow([
      "Voluntary payments",
      "",
      "Voluntary-Self",
      "",
    ]);
    voluntaryRow.getCell(1).font = { bold: true };
    rowIndex++;

    // Total voluntary payments (zero)
    const totalVoluntaryRow = worksheet.addRow([
      "TOTAL VOLUNTARY PAYMENTS",
      "",
      "",
      "0.00",
    ]);
    totalVoluntaryRow.getCell(1).font = { bold: true };
    totalVoluntaryRow.getCell(4).numFmt = "#,##0.00";
    totalVoluntaryRow.getCell(4).alignment = { horizontal: "right" };
  }

  // Format the entire worksheet
  formatWorksheet(worksheet);

  worksheet.spliceColumns(1, 0, []);

  worksheet.getCell("I1").value = "";
  worksheet.getCell("A1").value = "SAMOA NATIONAL PROVIDENT FUND";
  worksheet.getCell("A1").font = { bold: true, size: 16 };
  worksheet.getCell("A1").alignment = { horizontal: "center" };

  worksheet.spliceRows(16, 0, []);
  worksheet.mergeCells("B16:B17");
  worksheet.mergeCells("C16:C17");
  worksheet.mergeCells("D16:D17");
  worksheet.getCell("B16:B17").alignment = {
    vertical: "middle",
    horizontal: "center",
  };
  worksheet.getCell("C16:C17").alignment = {
    vertical: "middle",
    horizontal: "center",
  };
  worksheet.getCell("D16:D17").alignment = {
    vertical: "middle",
    horizontal: "center",
  };

  worksheet.getCell("B16:B17").border = {
    top: { style: "thin" },
    left: { style: "thin" },
    bottom: { style: "thin" },
    right: { style: "thin" },
  };

  worksheet.getCell("C16:C17").border = {
    top: { style: "thin" },
    bottom: { style: "thin" },
    right: { style: "thin" },
  };
  worksheet.getCell("D16:D17").border = {
    top: { style: "thin" },
    bottom: { style: "thin" },
    right: { style: "thin" },
  };

  worksheet.mergeCells("E16:F16");
  worksheet.mergeCells("G16:H16");
  worksheet.mergeCells("I16:J16");
  worksheet.mergeCells("K16:L16");
  worksheet.mergeCells("M16:N16");
  worksheet.mergeCells("O16:O17");

  worksheet.getCell("B16").value = "NPF#";
  worksheet.getCell("C16").value = "EMPLOYEE NAME";
  worksheet.getCell("D16").value = "TRANSACTION TYPE";

  worksheet.getCell("E16").value = "1";
  worksheet.getCell("G16").value = "2";
  worksheet.getCell("I16").value = "3";
  worksheet.getCell("K16").value = "4";
  worksheet.getCell("M16").value = "5";
  worksheet.getCell("O16").value = "TOTAL";

  worksheet.getCell("E16").alignment = {
    vertical: "middle",
    horizontal: "center",
  };
  worksheet.getCell("G16").alignment = {
    vertical: "middle",
    horizontal: "center",
  };
  worksheet.getCell("I16").alignment = {
    vertical: "middle",
    horizontal: "center",
  };
  worksheet.getCell("K16").alignment = {
    vertical: "middle",
    horizontal: "center",
  };
  worksheet.getCell("M16").alignment = {
    vertical: "middle",
    horizontal: "center",
  };
  worksheet.getCell("O16").alignment = {
    vertical: "middle",
    horizontal: "center",
  };

  worksheet.getCell("E16").border = {
    top: { style: "thin" },
    right: { style: "thin" },
  };
  worksheet.getCell("G16").border = {
    top: { style: "thin" },
    right: { style: "thin" },
  };
  worksheet.getCell("I16").border = {
    top: { style: "thin" },
    right: { style: "thin" },
  };
  worksheet.getCell("K16").border = {
    top: { style: "thin" },
    right: { style: "thin" },
  };
  worksheet.getCell("M16").border = {
    top: { style: "thin" },
    right: { style: "thin" },
  };
  worksheet.getCell("O16").border = {
    top: { style: "thin" },
    right: { style: "thin" },
    bottom: { style: "thin" },
  };
  worksheet.getCell("B15").border = {
    top: { style: "thin" },
    right: { style: "thin" },
    left: { style: "thin" },
  };
  worksheet.getCell("B15").value = "";

  worksheet.getCell("C15").border = {
    top: { style: "thin" },
    right: { style: "thin" },
  };

  // worksheet.mergeCells('D15:G15');
  worksheet.getCell("D15").value = "CONTRIBUTIONS FOR PAY PERIOD ENDING";
  worksheet.getCell("D15").font = {
    horizontal: "center",
    bold: true,
    size: 11,
    name: "Calibri",
  };
  worksheet.getCell("D15").alignment = { horizontal: "center" };
  worksheet.getCell("D15:G15").border = {
    bottom: { style: "thin" },
    top: { style: "thin" },
    right: { style: "thin" },
  };

  return worksheet;
}

/**
 * Process payslips and organize them by employee and period
 * @param {Array} payslips - Array of payslip documents
 * @param {string} periodType - Payment frequency
 * @returns {Object} Processed data
 */
function processPayslipsForNPF(payslips, periodType) {
  const employeeMap = new Map();
  const voluntaryPayments = [];

  payslips.forEach((payslip) => {
    const employeeId = payslip.employeeId;
    const npfNumber = payslip.npfNumber || payslip.employeeId;
    const employeeName = payslip.employeeName;

    // Get period index (0-4) based on periodType
    const periodIndex = getPeriodIndex(payslip, periodType);

    // Skip invalid periods
    if (periodIndex < 0 || periodIndex > 4) return;

    // Employee NPF contribution
    const employeeContribution = payslip.payrollBreakdown.deductions.npf || 0;

    // Employer NPF contribution
    const employerContribution =
      payslip.payrollBreakdown.employerContributions.npf || 0;

    // Create or update employee record
    if (!employeeMap.has(employeeId)) {
      employeeMap.set(employeeId, {
        id: employeeId,
        npfNumber,
        name: employeeName,
        periods: Array(5)
          .fill(null)
          .map(() => ({
            employeeContribution: 0,
            employerContribution: 0,
          })),
      });
    }

    const employee = employeeMap.get(employeeId);

    // Update period contributions
    employee.periods[periodIndex].employeeContribution += employeeContribution;
    employee.periods[periodIndex].employerContribution += employerContribution;

    // Check for voluntary contributions (if applicable in your system)
    if (payslip.allowanceEligible && payslip.payrollBreakdown.allowances > 0) {
      voluntaryPayments.push({
        npfNumber,
        name: employeeName,
        amount: payslip.payrollBreakdown.allowances,
      });
    }
  });

  return {
    employees: Array.from(employeeMap.values()),
    voluntaryPayments,
  };
}

/**
 * Get the period index based on payslip and periodType
 * @param {Object} payslip - Payslip document
 * @param {string} periodType - Payment frequency
 * @returns {number} Period index (0-4)
 */
function getPeriodIndex(payslip, periodType) {
  switch (periodType.toLowerCase()) {
    case "monthly":
      return Math.floor((payslip.weekNo - 1) / 2) % 5;
    case "fortnightly":
      return Math.floor((payslip.weekNo - 1) / 2) % 5;
    case "weekly":
      return (payslip.weekNo - 1) % 5;
    default:
      return -1;
  }
}

/**
 * Calculate total payments from all payslips
 * @param {Array} payslips - Array of payslip documents
 * @returns {number} Total payments
 */
function calculatePaymentsTotal(payslips) {
  return payslips.reduce((total, payslip) => {
    const employeeContribution = payslip.payrollBreakdown.deductions.npf || 0;
    const employerContribution =
      payslip.payrollBreakdown.employerContributions.npf || 0;
    return total + employeeContribution + employerContribution;
  }, 0);
}

/**
 * Format date as MM/DD/YYYY
 * @param {Date} date - Date object to format
 * @returns {string} Formatted date string
 */
function formatDate(date) {
  return `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()}`;
}

/**
 * Apply formatting to the worksheet
 * @param {Object} worksheet - ExcelJS worksheet object
 */
function formatWorksheet(worksheet) {
  // Add borders to all cells with content
  worksheet.eachRow({ includeEmpty: false }, function (row, rowNumber) {
    row.eachCell({ includeEmpty: false }, function (cell, colNumber) {
      // cell.border = {
      //   top: { style: 'thin' },
      //   left: { style: 'thin' },
      //   bottom: { style: 'thin' },
      //   right: { style: 'thin' }
      // };

      // Format numbers
      if (typeof cell.value === "string" && !isNaN(parseFloat(cell.value))) {
        cell.numFmt = "#,##0.00";
        cell.alignment = { horizontal: "right" };
      }
    });
  });
}
