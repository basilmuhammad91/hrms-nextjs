export async function createPayrollTemplate(
  workbook,
  { month, year, payslips, periodType, EmployerDetails }
) {
  const worksheet = workbook.addWorksheet("Payroll Template", {
    properties: { tabColor: { argb: "FF0000FF" } },
  });

  // Set column widths to match the reference layout
  worksheet.columns = [
    { header: "", key: "col_a", width: 12 }, // Employee
    { header: "", key: "col_b", width: 25 }, // Name
    { header: "", key: "col_c", width: 12 }, // Rate per hour
    { header: "", key: "col_d", width: 12 }, // Week 1
    { header: "", key: "col_e", width: 12 }, // Week 2
    { header: "", key: "col_f", width: 12 }, // Week 3
    { header: "", key: "col_g", width: 12 }, // Week 4
    { header: "", key: "col_h", width: 12 }, // Week 5
  ];

  worksheet.views = [{ showGridLines: false }];

  // Organize payslips data
  const organizedPayslips = organizePayrollData(payslips, periodType);
  let currentRow = 1;

  // Create payslips in rows of 2 (side by side layout)
  for (let i = 0; i < organizedPayslips.length; i += 2) {
    const leftPayslip = organizedPayslips[i];
    const rightPayslip = organizedPayslips[i + 1] || null;

    // Create left payslip
    currentRow = createPayslipSection(worksheet, leftPayslip, currentRow, 'A', EmployerDetails, month, year, periodType);
    
    // Create right payslip (if exists) in columns E-H
    if (rightPayslip) {
      createPayslipSection(worksheet, rightPayslip, currentRow - 15, 'E', EmployerDetails, month, year, periodType);
    }
    
    // Add spacing between rows
    currentRow += 2;
  }

  // Hide unused columns
  for (let i = 9; i <= 16384; i++) {
    worksheet.getColumn(i).hidden = true;
  }

  return worksheet;
}

function createPayslipSection(worksheet, payslip, startRow, startCol, employerDetails, month, year, periodType) {
  const colOffset = startCol.charCodeAt(0) - 65; // A=0, E=4
  
  // Header section with company name
  const headerRange = `${startCol}${startRow}:${String.fromCharCode(68 + colOffset)}${startRow}`;
  worksheet.mergeCells(headerRange);
  const headerCell = worksheet.getCell(`${startCol}${startRow}`);
  headerCell.value = employerDetails.businessName.toUpperCase();
  headerCell.font = { bold: true, size: 12, name: "Arial", color: { argb: "FFFFFFFF" } };
  headerCell.alignment = { horizontal: "center", vertical: "middle" };
  headerCell.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF000000" }
  };
  headerCell.border = {
    top: { style: "thin" },
    left: { style: "thin" },
    bottom: { style: "thin" },
    right: { style: "thin" }
  };

  // Employee info row
  const empRow = startRow + 1;
  const empCell1 = worksheet.getCell(`${startCol}${empRow}`);
  empCell1.value = "Employee:";
  empCell1.font = { bold: true, size: 10, name: "Arial" };
  empCell1.border = { left: { style: "thin" }, top: { style: "thin" } };

  const empCell2 = worksheet.getCell(`${String.fromCharCode(66 + colOffset)}${empRow}`);
  empCell2.value = payslip.employeeName;
  empCell2.font = { size: 10, name: "Arial" };
  empCell2.border = { top: { style: "thin" }, right: { style: "thin" } };

  const rateCell1 = worksheet.getCell(`${String.fromCharCode(67 + colOffset)}${empRow}`);
  rateCell1.value = "Rate per hour";
  rateCell1.font = { bold: true, size: 10, name: "Arial" };
  rateCell1.border = { top: { style: "thin" } };

  const rateCell2 = worksheet.getCell(`${String.fromCharCode(68 + colOffset)}${empRow}`);
  rateCell2.value = payslip.hourlyRate || 0;
  rateCell2.font = { size: 10, name: "Arial" };
  rateCell2.numFmt = "0.00";
  rateCell2.border = { top: { style: "thin" }, right: { style: "thin" } };

  // Week headers
  const weekRow = startRow + 2;
  const weekHeaders = getWeekHeaders(periodType);
  
  const weekCell1 = worksheet.getCell(`${String.fromCharCode(67 + colOffset)}${weekRow}`);
  weekCell1.value = "Week";
  weekCell1.font = { bold: true, size: 10, name: "Arial" };
  weekCell1.alignment = { horizontal: "center" };
  weekCell1.border = { 
    top: { style: "thin" }, 
    left: { style: "thin" }, 
    bottom: { style: "thin" },
    right: { style: "thin" } 
  };

  for (let i = 0; i < 5; i++) {
    const weekCell = worksheet.getCell(`${String.fromCharCode(68 + colOffset + i)}${weekRow}`);
    weekCell.value = i + 1;
    weekCell.font = { bold: true, size: 10, name: "Arial" };
    weekCell.alignment = { horizontal: "center" };
    weekCell.border = { 
      top: { style: "thin" }, 
      bottom: { style: "thin" },
      right: { style: "thin" } 
    };
  }

  // GROSS PAY section
  const grossRow = startRow + 3;
  const grossMergeRange = `${startCol}${grossRow}:${String.fromCharCode(66 + colOffset)}${grossRow}`;
  worksheet.mergeCells(grossMergeRange);
  const grossCell = worksheet.getCell(`${startCol}${grossRow}`);
  grossCell.value = "GROSS PAY:";
  grossCell.font = { bold: true, size: 10, name: "Arial" };
  grossCell.border = { 
    left: { style: "thin" }, 
    top: { style: "thin" },
    bottom: { style: "thin" },
    right: { style: "thin" }
  };

  // Gross pay values
  for (let i = 0; i < 5; i++) {
    const grossValueCell = worksheet.getCell(`${String.fromCharCode(67 + colOffset + i)}${grossRow}`);
    grossValueCell.value = payslip.weeklyGrossPay[i] || 0;
    grossValueCell.font = { size: 10, name: "Arial" };
    grossValueCell.numFmt = "0.00";
    grossValueCell.alignment = { horizontal: "right" };
    grossValueCell.border = { 
      top: { style: "thin" }, 
      bottom: { style: "thin" },
      right: { style: "thin" } 
    };
  }

  // Less Contributions section
  const contribRow = startRow + 4;
  const contribMergeRange = `${startCol}${contribRow}:${String.fromCharCode(66 + colOffset)}${contribRow}`;
  worksheet.mergeCells(contribMergeRange);
  const contribCell = worksheet.getCell(`${startCol}${contribRow}`);
  contribCell.value = "Less Contributions:";
  contribCell.font = { bold: true, size: 10, name: "Arial" };
  contribCell.border = { 
    left: { style: "thin" }, 
    right: { style: "thin" }
  };

  // PAYE section
  const payeRow = startRow + 5;
  const payeCell1 = worksheet.getCell(`${String.fromCharCode(65 + colOffset)}${payeRow}`);
  payeCell1.value = "PAYE";
  payeCell1.font = { size: 10, name: "Arial" };
  payeCell1.border = { left: { style: "thin" } };

  const payeCell2 = worksheet.getCell(`${String.fromCharCode(66 + colOffset)}${payeRow}`);
  payeCell2.value = "-";
  payeCell2.font = { size: 10, name: "Arial" };
  payeCell2.alignment = { horizontal: "center" };
  payeCell2.border = { right: { style: "thin" } };

  for (let i = 0; i < 5; i++) {
    const payeValueCell = worksheet.getCell(`${String.fromCharCode(67 + colOffset + i)}${payeRow}`);
    payeValueCell.value = payslip.weeklyPAYE[i] || 0;
    payeValueCell.font = { size: 10, name: "Arial" };
    payeValueCell.numFmt = "0.00";
    payeValueCell.alignment = { horizontal: "right" };
    payeValueCell.border = { right: { style: "thin" } };
  }

  // ACC section
  const accRow = startRow + 6;
  const accCell1 = worksheet.getCell(`${String.fromCharCode(65 + colOffset)}${accRow}`);
  accCell1.value = "ACC";
  accCell1.font = { size: 10, name: "Arial" };
  accCell1.border = { left: { style: "thin" } };

  const accCell2 = worksheet.getCell(`${String.fromCharCode(66 + colOffset)}${accRow}`);
  accCell2.value = "-";
  accCell2.font = { size: 10, name: "Arial" };
  accCell2.alignment = { horizontal: "center" };
  accCell2.border = { right: { style: "thin" } };

  for (let i = 0; i < 5; i++) {
    const accValueCell = worksheet.getCell(`${String.fromCharCode(67 + colOffset + i)}${accRow}`);
    accValueCell.value = payslip.weeklyACC[i] || 0;
    accValueCell.font = { size: 10, name: "Arial" };
    accValueCell.numFmt = "0.00";
    accValueCell.alignment = { horizontal: "right" };
    accValueCell.border = { right: { style: "thin" } };
  }

  // NPF section
  const npfRow = startRow + 7;
  const npfCell1 = worksheet.getCell(`${String.fromCharCode(65 + colOffset)}${npfRow}`);
  npfCell1.value = "NPF";
  npfCell1.font = { size: 10, name: "Arial" };
  npfCell1.border = { left: { style: "thin" } };

  const npfCell2 = worksheet.getCell(`${String.fromCharCode(66 + colOffset)}${npfRow}`);
  npfCell2.value = "-";
  npfCell2.font = { size: 10, name: "Arial" };
  npfCell2.alignment = { horizontal: "center" };
  npfCell2.border = { right: { style: "thin" } };

  for (let i = 0; i < 5; i++) {
    const npfValueCell = worksheet.getCell(`${String.fromCharCode(67 + colOffset + i)}${npfRow}`);
    npfValueCell.value = payslip.weeklyNPF[i] || 0;
    npfValueCell.font = { size: 10, name: "Arial" };
    npfValueCell.numFmt = "0.00";
    npfValueCell.alignment = { horizontal: "right" };
    npfValueCell.border = { right: { style: "thin" } };
  }

  // Empty row
  const emptyRow = startRow + 8;
  for (let i = 0; i < 4; i++) {
    const emptyCell = worksheet.getCell(`${String.fromCharCode(65 + colOffset + i)}${emptyRow}`);
    emptyCell.border = { 
      left: i === 0 ? { style: "thin" } : undefined,
      right: i === 3 ? { style: "thin" } : undefined
    };
  }

  // NET PAY section
  const netRow = startRow + 9;
  const netCell1 = worksheet.getCell(`${String.fromCharCode(65 + colOffset)}${netRow}`);
  netCell1.value = "NET PAY:";
  netCell1.font = { bold: true, size: 10, name: "Arial" };
  netCell1.border = { 
    left: { style: "thin" }, 
    top: { style: "thin" },
    bottom: { style: "thin" }
  };

  const netCell2 = worksheet.getCell(`${String.fromCharCode(66 + colOffset)}${netRow}`);
  netCell2.value = "$";
  netCell2.font = { bold: true, size: 10, name: "Arial" };
  netCell2.alignment = { horizontal: "center" };
  netCell2.border = { 
    top: { style: "thin" },
    bottom: { style: "thin" },
    right: { style: "thin" }
  };

  for (let i = 0; i < 5; i++) {
    const netValueCell = worksheet.getCell(`${String.fromCharCode(67 + colOffset + i)}${netRow}`);
    const grossPay = payslip.weeklyGrossPay[i] || 0;
    const paye = payslip.weeklyPAYE[i] || 0;
    const acc = payslip.weeklyACC[i] || 0;
    const npf = payslip.weeklyNPF[i] || 0;
    const netPay = grossPay - paye - acc - npf;
    
    netValueCell.value = netPay;
    netValueCell.font = { bold: true, size: 10, name: "Arial" };
    netValueCell.numFmt = "0.00";
    netValueCell.alignment = { horizontal: "right" };
    netValueCell.border = { 
      top: { style: "thin" },
      bottom: { style: "thin" },
      right: { style: "thin" }
    };
  }

  return startRow + 15;
}

function organizePayrollData(payslips, periodType) {
  const organized = new Map();

  payslips.forEach((payslip) => {
    const key = `${payslip.employeeId}`;
    if (!organized.has(key)) {
      organized.set(key, {
        employeeName: payslip.employeeName,
        hourlyRate: payslip.hourlyRate || 0,
        weeklyGrossPay: new Array(5).fill(0),
        weeklyPAYE: new Array(5).fill(0),
        weeklyACC: new Array(5).fill(0),
        weeklyNPF: new Array(5).fill(0),
      });
    }

    const entry = organized.get(key);
    const weekIndex = (payslip.weekNo - 1) % 5;
    
    if (weekIndex >= 0 && weekIndex < 5) {
      entry.weeklyGrossPay[weekIndex] = payslip.payrollBreakdown?.grossPay || 0;
      entry.weeklyPAYE[weekIndex] = payslip.payrollBreakdown?.deductions?.paye || 0;
      entry.weeklyACC[weekIndex] = payslip.payrollBreakdown?.deductions?.acc || 0;
      entry.weeklyNPF[weekIndex] = payslip.payrollBreakdown?.deductions?.npf || 0;
    }
  });

  return Array.from(organized.values());
}

function getWeekHeaders(periodType) {
  switch (periodType) {
    case "monthly":
      return ["1", "2", "3", "4", "5"];
    case "fortnightly":
      return ["F/N 1", "F/N 2", "F/N 3", "F/N 4", "F/N 5"];
    default: // weekly
      return ["Week 1", "Week 2", "Week 3", "Week 4", "Week 5"];
  }
}

function getMonthName(month) {
  const monthNames = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
  ];
  return monthNames[month - 1] || "";
}