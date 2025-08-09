export async function createNPFTemplate(
  workbook,
  { month, year, payslips, periodType, EmployerDetails }
) {
  const worksheet = workbook.addWorksheet("NPF Contribution", {
    properties: { tabColor: { argb: "FFC0000" } },
  });

  // Set column widths
  worksheet.columns = [
    { header: "", key: "col_a", width: 17 }, // NPF#
    { header: "", key: "col_b", width: 55 }, // NAME OF EMPLOYEE
    { header: "", key: "col_c", width: 12 }, // 1
    { header: "", key: "col_d", width: 12 }, // 2
    { header: "", key: "col_e", width: 12 }, // 3
    { header: "", key: "col_f", width: 12 }, // 4
    { header: "", key: "col_g", width: 12 }, // 5
    { header: "", key: "col_h", width: 12 }, // TOTAL
  ];

  worksheet.views = [{ showGridLines: false }];

  // Add title
  worksheet.mergeCells("A1:I1");
  const titleCell = worksheet.getCell("A1");
  titleCell.value = "SAMOA";
  titleCell.font = { bold: true, size: 24 };
  titleCell.alignment = { horizontal: "center" };

  worksheet.mergeCells("A2:I2");
  const titleCells = worksheet.getCell("A2");
  titleCells.value = "NATIONAL PROVIDENT FUND";
  titleCells.font = { bold: true, size: 24 };
  titleCells.alignment = { horizontal: "center" };

  // Add company details
  worksheet.getCell("A3").value = "Employer :";
  worksheet.getCell("A3").font = { bold: true, size: 14, name: "Arial" };
  worksheet.getCell("B3").font = { size: 14, name: "Arial" };
  worksheet.getCell("B3").value = EmployerDetails.npfNumber;
  worksheet.getCell("A4").value = "Name :";
  worksheet.getCell("A4").font = { bold: true, size: 14, name: "Arial" };
  worksheet.getCell("B4").value = EmployerDetails.businessName.toUpperCase();
  worksheet.getCell("B4").font = { size: 14, name: "Arial" };
  worksheet.getCell("A5").value = "Address :";
  worksheet.getCell("A5").font = { bold: true, size: 14, name: "Arial" };
  worksheet.getCell("B5").value = EmployerDetails.address.toUpperCase();
  worksheet.getCell("B5").font = { size: 14, name: "Arial" };
  worksheet.getCell("A6").value = "Contact :";
  worksheet.getCell("A6").font = { bold: true, size: 14, name: "Arial" };
  worksheet.getCell("B6").value =
    `${EmployerDetails.cpFirstName} ${EmployerDetails.cpMiddleName} ${EmployerDetails.cpSurname}`.toUpperCase();
  worksheet.getCell("B6").font = { size: 14, name: "Arial" };

  worksheet.mergeCells("A9:B11");
  worksheet.getCell("A9").fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FFFFFF" },
  };

  // Add contribution schedule header

  worksheet.mergeCells("C9:H9");
  const scheduleHeader = worksheet.getCell("D9");
  scheduleHeader.value = "C O N T R I B U T I O N            S C H E D U L E";
  scheduleHeader.font = { bold: true, size: 14, name: "Arial" };
  scheduleHeader.border = {
    bottom: { style: "thin" },
  };
  scheduleHeader.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FFFFFF" },
  };
  scheduleHeader.alignment = { horizontal: "left" };

  // Add page and period header
  worksheet.mergeCells("C10:H10");
  const pageHeader = worksheet.getCell("D10");
  pageHeader.value = `Page: 1                 ${
    periodType === "monthly"
      ? "Month"
      : periodType === "fortnightly"
      ? "Fortnight"
      : "Week"
  }: ${getMonthName(month)}-${year}`;
  pageHeader.font = {
    horizontal: "center",
    bold: true,
    size: 14,
    name: "Arial",
  };

  pageHeader.border = {
    bottom: { style: "thin" },
    top: { style: "thin" },
    left: { style: "thin" },
    right: { style: "thin" },
  };

  // Add contribution period header
  worksheet.mergeCells("C11:H11");
  const periodHeader = worksheet.getCell("D11");
  periodHeader.value = "CONTRIBUTIONS FOR PAY PERIOD ENDING";
  periodHeader.font = {
    horizontal: "center",
    bold: true,
    size: 14,
    name: "Arial",
  };

  periodHeader.border = {
    bottom: { style: "thin" },
    top: { style: "thin" },
    left: { style: "thin" },
    right: { style: "thin" },
  };

  // Organize payslips based on period type
  const organizedPayslips = organizePayslips(payslips, periodType);

  // Add column headers based on period type
  const columnHeaders = getColumnHeaders(periodType);
  columnHeaders.forEach((header, index) => {
    const cell = worksheet.getCell(`${String.fromCharCode(67 + index)}12`);
    cell.value = header;
    cell.font = { horizontal: "center", bold: true, size: 12, name: "Arial" };
    cell.border = {
      top: { style: "thin" },
      left: { style: "thin" },
      bottom: { style: "thin" },
      right: { style: "thin" },
    };
  });

  // Add NPF# and NAME OF EMPLOYEE headers
  worksheet.getCell("A13").value = "NPF#";
  worksheet.getCell("A13").border = {
    top: { style: "thin" },
    right: { style: "thin" },
    bottom: { style: "thin" },
  };

  worksheet.getCell("A13").font = {
    horizontal: "center",
    bold: true,
    size: 12,
    name: "Arial",
  };
  worksheet.getCell("B13").font = {
    horizontal: "center",
    bold: true,
    size: 12,
    name: "Arial",
  };
  worksheet.getCell("B13").border = {
    top: { style: "thin" },
    bottom: { style: "thin" },
    right: { style: "thin" },
  };

  worksheet.getCell("B13").value = "NAME OF EMPLOYEE";

  worksheet.getCell("A14:H14").value = "";
  worksheet.mergeCells("A14:H14");
  worksheet.getCell("A14:H14").fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FFFFFF" },
  };

  // Add data rows from organized payslips
  const startRow = 15;
  organizedPayslips.forEach((payslip) => {
    const row = worksheet.addRow([
      payslip.npfNumber || 0,
      payslip.employeeName,
      ...generatePeriodValues(payslip, periodType),
      calculateTotalNPF(payslip),
    ]);

    // Style the data row
    row.eachCell((cell) => {
      cell.border = {
        top: { style: "thin" },
        left: { style: "thin" },
        bottom: { style: "thin" },
        right: { style: "thin" },
      };
      cell.font = { size: 12, name: "Arial", bold: true };
      if (typeof cell.value === "number") {
        cell.numFmt = "0.00";
        cell.font = {
          horizontal: "right",
          size: 12,
          name: "Arial",
          bold: true,
        };
      }
    });
  });

  // Add formulas for totals in row 13
  ["C", "D", "E", "F", "G", "H"].forEach((col) => {
    const cell = worksheet.getCell(`${col}13`);
    cell.value = {
      formula: `SUM(${col}${startRow}:${col}${
        startRow + organizedPayslips.length - 1
      })`,
    };
    cell.numFmt = "0.00";
    cell.font = { horizontal: "right", bold: true, size: 12, name: "Arial" };
    cell.font = { bold: true, size: 12, name: "Arial" };
    cell.border = {
      top: { style: "thin" },
      left: { style: "thin" },
      bottom: { style: "thin" },
      right: { style: "thin" },
    };
  });

  for (let row = 1; row <= organizedPayslips.length - 1; row++) {
    for (let col = 1; col <= 9; col++) {
      // A to H = columns 1 to 8
      const cell = worksheet.getCell(row, col);
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFFFFF" },
      };
    }
  }

  // Hide columns I to XFD (max Excel column range)
  for (let i = 10; i <= 16384; i++) {
    worksheet.getColumn(i).hidden = true;
  }

  return worksheet;
}

function organizePayslips(payslips, periodType) {
  const organized = new Map();

  payslips.forEach((payslip) => {
    console.log("Organizing payslip:", payslip);
    const key = getPayslipKey(payslip, periodType);
    if (!organized.has(key)) {
      organized.set(key, {
        npfNumber: payslip.npfNumber || 0,
        employeeName: payslip.employeeName,
        periods: new Map(),
        totalNPF: 0,
      });
    }

    const entry = organized.get(key);
    const periodNum = getPeriodNumber(payslip, periodType);
    const npfAmount = payslip.payrollBreakdown.deductions.npf || 0;

    // Only update if this period hasn't been recorded yet or has a higher value
    if (
      !entry.periods.has(periodNum) ||
      entry.periods.get(periodNum) < npfAmount
    ) {
      entry.periods.set(periodNum, npfAmount);
      // Recalculate total NPF after updating period amount
      entry.totalNPF = Array.from(entry.periods.values()).reduce(
        (sum, val) => sum + val,
        0
      );
    }
  });

  return Array.from(organized.values());
}

function getPayslipKey(payslip, periodType) {
  return `${payslip.employeeId}-${periodType}`;
}

function getPeriodNumber(payslip, periodType) {
  switch (periodType) {
    case "monthly":
      return payslip.weekNo;
    case "fortnightly":
      return Math.ceil(payslip.weekNo / 2);
    default: // weekly
      return payslip.weekNo;
  }
}

function getColumnHeaders(periodType) {
  switch (periodType) {
    case "monthly":
      return ["1", "2", "3", "4", "5", "TOTAL"];
    case "fortnightly":
      return ["F/N 1", "F/N 2", "F/N 3", "F/N 4", "F/N 5", "TOTAL"];
    default: // weekly
      return ["Week 1", "Week 2", "Week 3", "Week 4", "Week 5", "TOTAL"];
  }
}

function generatePeriodValues(payslip, periodType) {
  const values = [];
  const maxPeriods = 5;

  for (let i = 1; i <= maxPeriods; i++) {
    values.push(payslip.periods.get(i) || 0);
  }

  return values;
}

function calculateTotalNPF(payslip) {
  return payslip.totalNPF;
}

function getMonthName(month) {
  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  return monthNames[month - 1] || "";
}
