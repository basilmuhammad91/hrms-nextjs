import { jsPDF } from 'jspdf';
import fs from 'fs';
import path from 'path';

// Main PDF generation function
export async function createACCPDFTemplate({
  month,
  year,
  payslips,
  periodType,
  EmployerDetails,
}) {
  return new Promise((resolve, reject) => {
    try {
      console.log('Starting PDF generation with params:', {
        month,
        year,
        payslipsCount: payslips?.length || 0,
        periodType,
        employerDetails: EmployerDetails,
      });

      // Define fonts (jsPDF uses built-in fonts or custom fonts; we'll use built-in Helvetica)
      const font = 'Helvetica';
      const fontBold = 'Helvetica-Bold';

      // Input validation
      if (!payslips || !Array.isArray(payslips)) {
        throw new Error('Payslips must be an array');
      }
      if (!EmployerDetails || !EmployerDetails.employerId) {
        throw new Error('EmployerDetails is required with employerId');
      }
      if (!month || !year || !periodType) {
        throw new Error('Month, year, and periodType are required');
      }

      // Initialize jsPDF
      const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'pt',
        format: 'a4',
      });

      // Set margins
      const margin = 30;
      let yPosition = margin;

      // Organize payslips and calculate totals
      const organizedPayslips = organizePayslips(payslips, periodType);
      const periodTotals = calculatePeriodTotals(organizedPayslips, periodType);
      const columnHeaders = getColumnHeaders(periodType).slice(0, -1); // Exclude TOTAL

      // Title
      doc.setFont(fontBold);
      doc.setFontSize(24);
      doc.text('SAMOA', 842 / 2, yPosition, { align: 'center' });
      yPosition += 20;
      doc.text('ACCIDENT COMPENSATION CORPORATION', 842 / 2, yPosition, { align: 'center' });
      yPosition += 40;

      // Employer Details
      doc.setFontSize(14);
      doc.setFont(fontBold);
      doc.text(`Employer: ${EmployerDetails?.npfNumber || 'N/A'}`, margin, yPosition);
      yPosition += 20;
      doc.text(`Name: ${(EmployerDetails?.businessName || 'N/A').toUpperCase()}`, margin, yPosition);
      yPosition += 20;
      doc.text(`Address: ${(EmployerDetails?.address || 'N/A').toUpperCase()}`, margin, yPosition);
      yPosition += 20;
      doc.text(
        `Contact: ${`${EmployerDetails?.cpFirstName || ''} ${
          EmployerDetails?.cpMiddleName || ''
        } ${EmployerDetails?.cpSurname || ''}`.trim().toUpperCase() || 'N/A'}`,
        margin,
        yPosition
      );
      yPosition += 40;

      // Contribution Schedule Header
      doc.setFontSize(14);
      doc.text('C O N T R I B U T I O N   S C H E D U L E', 842 / 2, yPosition, { align: 'center' });
      yPosition += 20;
      doc.text(
        `Page: 1   ${
          periodType === 'monthly'
            ? 'Month'
            : periodType === 'fortnightly'
            ? 'Fortnight'
            : 'Week'
        }: ${getMonthName(month)}-${year}`,
        842 / 2,
        yPosition,
        { align: 'center' }
      );
      yPosition += 20;
      doc.text('CONTRIBUTIONS FOR PAY PERIOD ENDING', 842 / 2, yPosition, { align: 'center' });
      yPosition += 20;

      // Table setup
      const columnWidths = [80, 220, 80, 80, 80, 80, 80, 80]; // NPF#, Name, Periods, Total
      const tableX = margin;
      const tableWidth = columnWidths.reduce((sum, w) => sum + w, 0);
      const tableStartY = yPosition;

      // Draw table headers
      doc.setFontSize(12);
      doc.setFont(fontBold);
      doc.setFillColor(240, 240, 240); // Light gray for header
      doc.rect(tableX, yPosition, tableWidth, 20, 'F'); // Header background
      let xPosition = tableX;

      // Header texts
      const headers = ['NPF#', 'NAME OF EMPLOYEE', ...columnHeaders, 'TOTAL'];
      headers.forEach((header, index) => {
        const align = index === 0 || index === 1 ? 'left' : 'right';
        const textX = align === 'left' ? xPosition + 5 : xPosition + columnWidths[index] - 5;
        doc.text(header, textX, yPosition + 15, { align });
        xPosition += columnWidths[index];
      });
      yPosition += 20;

      // Draw table rows
      doc.setFont(font);
      organizedPayslips.forEach((payslip) => {
        xPosition = tableX;
        const periodValues = generatePeriodValues(payslip, periodType);
        const row = [
          payslip.npfNumber || '',
          (payslip.employeeName || '').substring(0, 40),
          ...periodValues.map((value) => value.toFixed(2)),
          calculateTotalACC(payslip).toFixed(2),
        ];

        row.forEach((cell, index) => {
          const align = index === 0 || index === 1 ? 'left' : 'right';
          const textX = align === 'left' ? xPosition + 5 : xPosition + columnWidths[index] - 5;
          doc.text(cell, textX, yPosition + 15, { align });
          xPosition += columnWidths[index];
        });
        yPosition += 20;
      });

      // Draw totals row
      doc.setFont(fontBold);
      doc.setFillColor(240, 240, 240);
      doc.rect(tableX, yPosition, tableWidth, 20, 'F');
      xPosition = tableX;
      const totalRow = [
        'TOTALS',
        '',
        ...periodTotals.map((total) => total.toFixed(2)),
        periodTotals.reduce((sum, val) => sum + val, 0).toFixed(2),
      ];

      totalRow.forEach((cell, index) => {
        const align = index === 0 || index === 1 ? 'left' : 'right';
        const textX = align === 'left' ? xPosition + 5 : xPosition + columnWidths[index] - 5;
        if (index === 0) {
          doc.text(cell, xPosition + 5, yPosition + 15, { align, maxWidth: columnWidths[0] + columnWidths[1] });
        } else if (index > 1) {
          doc.text(cell, textX, yPosition + 15, { align });
        }
        xPosition += columnWidths[index];
      });
      yPosition += 20;

      // Draw table borders
      doc.setDrawColor(0, 0, 0);
      let currentY = tableStartY;
      while (currentY <= yPosition) {
        doc.line(tableX, currentY, tableX + tableWidth, currentY); // Horizontal lines
        currentY += 20;
      }
      xPosition = tableX;
      columnWidths.forEach((width) => {
        doc.line(xPosition, tableStartY, xPosition, yPosition); // Vertical lines
        xPosition += width;
      });
      doc.line(xPosition, tableStartY, xPosition, yPosition); // Final vertical line

      // Generate PDF buffer
      const pdfBuffer = doc.output('arraybuffer');
      console.log('PDF generation completed successfully, buffer size:', pdfBuffer.byteLength);
      resolve(Buffer.from(pdfBuffer));
    } catch (error) {
      console.error('Main PDF generation error:', error);
      reject(error);
    }
  });
}

// Helper functions remain unchanged
function organizePayslips(payslips, periodType) {
  try {
    console.log('Organizing payslips:', payslips.length, 'periodType:', periodType);

    if (!Array.isArray(payslips) || payslips.length === 0) {
      console.log('No payslips to organize');
      return [];
    }

    const organized = new Map();

    payslips.forEach((payslip, index) => {
      try {
        if (!payslip || !payslip.employeeId) {
          console.log(`Skipping payslip ${index}: missing employeeId`);
          return;
        }

        const key = `${payslip.employeeId}`;
        if (!organized.has(key)) {
          organized.set(key, {
            npfNumber: payslip.npfNumber || '',
            employeeName: payslip.employeeName || 'Unknown',
            periods: new Map(),
            totalACC: 0,
          });
        }

        const entry = organized.get(key);
        const periodNum = getPeriodNumber(payslip, periodType);
        const accAmount = payslip.payrollBreakdown?.deductions?.acc || 0;

        console.log(
          `Processing payslip ${index}: employee ${payslip.employeeId}, period ${periodNum}, acc ${accAmount}`
        );

        entry.periods.set(periodNum, accAmount);
        entry.totalACC = Array.from(entry.periods.values()).reduce(
          (sum, val) => sum + val,
          0
        );
      } catch (payslipError) {
        console.error(`Error processing payslip ${index}:`, payslipError);
      }
    });

    const result = Array.from(organized.values());
    console.log('Organized result:', result.length, 'employees');
    return result;
  } catch (error) {
    console.error('Error organizing payslips:', error);
    return [];
  }
}

function getPeriodNumber(payslip, periodType) {
  try {
    if (!payslip) return 1;

    switch (periodType) {
      case 'monthly':
        return payslip.weekNo || 1;
      case 'fortnightly':
        return Math.ceil((payslip.weekNo || 1) / 2);
      default: // weekly
        return payslip.weekNo || 1;
    }
  } catch (error) {
    console.error('Error getting period number:', error);
    return 1;
  }
}

function getColumnHeaders(periodType) {
  try {
    switch (periodType) {
      case 'monthly':
        return ['1', '2', '3', '4', '5', 'TOTAL'];
      case 'fortnightly':
        return ['F/N 1', 'F/N 2', 'F/N 3', 'F/N 4', 'F/N 5', 'TOTAL'];
      default: // weekly
        return ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'TOTAL'];
    }
  } catch (error) {
    console.error('Error getting column headers:', error);
    return ['1', '2', '3', '4', '5', 'TOTAL'];
  }
}

function generatePeriodValues(payslip, periodType) {
  try {
    const values = [];
    const maxPeriods = 5;

    for (let i = 1; i <= maxPeriods; i++) {
      values.push(payslip.periods?.get(i) || 0);
    }

    return values;
  } catch (error) {
    console.error('Error generating period values:', error);
    return [0, 0, 0, 0, 0];
  }
}

function calculateTotalACC(payslip) {
  try {
    return payslip.totalACC || 0;
  } catch (error) {
    console.error('Error calculating total ACC:', error);
    return 0;
  }
}

function calculatePeriodTotals(organizedPayslips, periodType) {
  try {
    const totals = [0, 0, 0, 0, 0];

    organizedPayslips.forEach((payslip) => {
      try {
        const periodValues = generatePeriodValues(payslip, periodType);
        periodValues.forEach((value, index) => {
          totals[index] += value || 0;
        });
      } catch (payslipError) {
        console.error('Error calculating totals for payslip:', payslipError);
      }
    });

    console.log('Period totals calculated:', totals);
    return totals;
  } catch (error) {
    console.error('Error calculating period totals:', error);
    return [0, 0, 0, 0, 0];
  }
}

function getMonthName(month) {
  try {
    const monthNames = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ];
    return monthNames[month - 1] || '';
  } catch (error) {
    console.error('Error getting month name:', error);
    return '';
  }
}