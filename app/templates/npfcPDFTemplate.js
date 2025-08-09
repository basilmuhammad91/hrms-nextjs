import { jsPDF } from 'jspdf';

// Add Calibri font (requires Calibri TTF file; fallback to Helvetica if unavailable)
// import 'path/to/calibri.js'; // Ensure Calibri font is included in the project

/**
 * Creates an NPF Contribution Report as a PDF with actual calculated values
 * @param {Object} params - Parameters
 * @param {string} params.month - Month of the period
 * @param {string} params.year - Year of the period
 * @param {Array} params.payslips - Array of payslip documents
 * @param {string} params.periodType - Payment frequency (monthly, fortnightly, weekly)
 * @param {Object} params.EmployerDetails - Employer information
 * @returns {Promise<Buffer>} PDF buffer
 */
export async function createNPFContributionPDF(
  { month, year, payslips, periodType, EmployerDetails }
) {
  return new Promise((resolve, reject) => {
    try {
      console.log("Starting NPF Contribution PDF creation...");
      console.log(`Creating NPF template for ${month}-${year} with ${payslips?.length || 0} payslips`);

      // Validate inputs
      if (!month || !year) throw new Error('Month and year are required');
      if (!payslips || !Array.isArray(payslips)) throw new Error('Payslips must be an array');
      if (!periodType) throw new Error('Period type is required');
      if (!EmployerDetails?.businessName) throw new Error('EmployerDetails with businessName is required');

      // Initialize jsPDF
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'pt',
        format: 'a4',
      });

      const pageWidth = doc.internal.pageSize.width; // 595pt
      const pageHeight = doc.internal.pageSize.height; // 842pt
      const margin = 20; // 0.3 inches ≈ 21.6pt
      let currentY = margin;

      // Column widths (converted from Excel units, 1 unit ≈ 5.2pt, total ~550pt)
      const colWidths = {
        A: 104, // 20 units
        B: 130, // 25 units
        C: 78,  // 15 units
        D: 52,  // 10 units
        E: 52,  // 10 units
        F: 52,  // 10 units
        G: 52,  // 10 units
        H: 52,  // 10 units
        I: 52,  // 10 units
        J: 52,  // 10 units
        K: 52,  // 10 units
        L: 52,  // 10 units
        M: 52,  // 10 units
        N: 52   // 10 units
      };
      const totalTableWidth = Object.values(colWidths).reduce((sum, w) => sum + w, 0);
      const colPositions = {
        A: margin,
        B: margin + colWidths.A,
        C: margin + colWidths.A + colWidths.B,
        D: margin + colWidths.A + colWidths.B + colWidths.C,
        E: margin + colWidths.A + colWidths.B + colWidths.C + colWidths.D,
        F: margin + colWidths.A + colWidths.B + colWidths.C + colWidths.D + colWidths.E,
        G: margin + colWidths.A + colWidths.B + colWidths.C + colWidths.D + colWidths.E + colWidths.F,
        H: margin + colWidths.A + colWidths.B + colWidths.C + colWidths.D + colWidths.E + colWidths.F + colWidths.G,
        I: margin + colWidths.A + colWidths.B + colWidths.C + colWidths.D + colWidths.E + colWidths.F + colWidths.G + colWidths.H,
        J: margin + colWidths.A + colWidths.B + colWidths.C + colWidths.D + colWidths.E + colWidths.F + colWidths.G + colWidths.H + colWidths.I,
        K: margin + colWidths.A + colWidths.B + colWidths.C + colWidths.D + colWidths.E + colWidths.F + colWidths.G + colWidths.H + colWidths.I + colWidths.J,
        L: margin + colWidths.A + colWidths.B + colWidths.C + colWidths.D + colWidths.E + colWidths.F + colWidths.G + colWidths.H + colWidths.I + colWidths.J + colWidths.K,
        M: margin + colWidths.A + colWidths.B + colWidths.C + colWidths.D + colWidths.E + colWidths.F + colWidths.G + colWidths.H + colWidths.I + colWidths.J + colWidths.K + colWidths.L,
        N: margin + colWidths.A + colWidths.B + colWidths.C + colWidths.D + colWidths.E + colWidths.F + colWidths.G + colWidths.H + colWidths.I + colWidths.J + colWidths.K + colWidths.L + colWidths.M
      };

      // Calculate maximum payslip rows to fit on one page
      const rowHeight = 15; // 20 Excel points ≈ 15pt
      const headerHeight = 20; // 26.67 Excel points ≈ 20pt
      const fixedContentHeight = (
        20 + // Title (row 1)
        15 + // Employer Details header (row 2)
        5 * 15 + // Employer fields (rows 3–7)
        15 + // Space (row 8)
        15 + // Contribution Schedule header (row 9)
        4 * 15 + // Period details (rows 10–13)
        15 + // Space (row 14)
        15 + // Contributions header (row 15)
        20 + // Table headers (row 16)
        20 + // Subheaders (row 17)
        15 + // Total compulsory row
        15 + // Space
        15 + // Loan Repayments header
        15 + // Total Loan Repayments
        15 + // Space
        15 + // Voluntary Payments header
        15 + // Total Voluntary Payments
        15 // Space
      ); // ≈ 260pt
      const availableHeight = pageHeight - 2 * margin - fixedContentHeight; // ≈ 542pt
      const maxPayslipRows = Math.floor(availableHeight / rowHeight); // ≈ 36 rows
      const payslipsToShow = Math.min(payslips.length, maxPayslipRows - 3); // Reserve 3 empty rows

      // Set font to Calibri (or Helvetica if Calibri TTF unavailable)
      doc.setFont('Calibri', 'normal'); // Requires Calibri font added to jsPDF
      doc.setFontSize(11);

      // Title - SAMOA NATIONAL PROVIDENT FUND
      doc.setFontSize(16).setFont('Calibri', 'bold');
      doc.text('SAMOA NATIONAL PROVIDENT FUND', pageWidth / 2, currentY + 14, { align: 'center', maxWidth: totalTableWidth });
      doc.setLineWidth(0.5);
      doc.rect(colPositions.A, currentY, totalTableWidth, 20).stroke();
      currentY += 20;

      // Employer Details section
      doc.setFontSize(11).setFont('Calibri', 'bold');
      doc.text('Employer Details', colPositions.A + 5, currentY + 10, { align: 'left', maxWidth: colWidths.A });
      doc.rect(colPositions.A, currentY, colWidths.A + colWidths.B, 15).stroke();
      currentY += 15;

      // Employer information
      const employerFields = [
        ['EMPLOYER NUMBER', EmployerDetails.npfNumber || ''],
        ['EMPLOYER NAME', (EmployerDetails.businessName || '').toUpperCase()],
        ['EMAIL/ADDRESS', (EmployerDetails.address || '').toUpperCase()],
        ['TELEPHONE', EmployerDetails.phone || ''],
        [
          'CONTACT',
          `${EmployerDetails.cpFirstName || ''} ${EmployerDetails.cpMiddleName || ''} ${EmployerDetails.cpSurname || ''}`.trim().toUpperCase(),
        ],
      ];

      employerFields.forEach((field) => {
        doc.setFontSize(11).setFont('Calibri', 'normal');
        doc.rect(colPositions.A, currentY, 180, 15).stroke();
        doc.rect(colPositions.B, currentY, 250, 15).stroke();
        const label = doc.splitTextToSize(field[0], 180 - 10);
        const value = doc.splitTextToSize(field[1], 250 - 10);
        doc.text(label, colPositions.A + 5, currentY + 10, { align: 'left' });
        doc.text(value, colPositions.B + 5, currentY + 10, { align: 'left' });
        currentY += 15;
      });

      // Space
      currentY += 15;

      // Contribution Schedule section
      doc.setFontSize(11).setFont('Calibri', 'bold');
      doc.text('Contribution Schedule', colPositions.A + 5, currentY + 10, { align: 'left', maxWidth: colWidths.A });
      doc.rect(colPositions.A, currentY, colWidths.A + colWidths.B, 15).stroke();
      currentY += 15;

      // Period details
      const startOfMonth = new Date(year, month - 1, 1);
      const endOfMonth = new Date(year, month, 0);
      const paymentsTotal = calculatePaymentsTotal(payslips);
      const periodDetails = [
        ['Period Start', formatDate(startOfMonth)],
        ['Period End', formatDate(endOfMonth)],
        ['Schedule Frequency', periodType.charAt(0).toUpperCase() + periodType.slice(1)],
        ['Payments Total', paymentsTotal.toFixed(2)],
      ];

      periodDetails.forEach((detail) => {
        doc.setFontSize(11).setFont('Calibri', 'normal');
        doc.rect(colPositions.A, currentY, 180, 15).stroke();
        doc.rect(colPositions.B, currentY, 250, 15).stroke();
        const label = doc.splitTextToSize(detail[0], 180 - 10);
        const value = doc.splitTextToSize(detail[1], 250 - 10);
        doc.text(label, colPositions.A + 5, currentY + 10, { align: 'left' });
        doc.text(value, colPositions.B + (detail[0] === 'Payments Total' ? colWidths.B - 5 : 5), currentY + 10, { align: detail[0] === 'Payments Total' ? 'right' : 'left' });
        currentY += 15;
      });

      // Space
      currentY += 15;

      // Contributions header
      doc.setFontSize(11).setFont('Calibri', 'bold');
      const contribHeader = 'CONTRIBUTIONS FOR PAY PERIOD ENDING';
      doc.text(contribHeader, colPositions.D + (colWidths.D + colWidths.E + colWidths.F + colWidths.G + colWidths.H + colWidths.I + colWidths.J + colWidths.K + colWidths.L + colWidths.M) / 2, currentY + 10, { align: 'center', maxWidth: colWidths.D + colWidths.E + colWidths.F + colWidths.G + colWidths.H + colWidths.I + colWidths.J + colWidths.K + colWidths.L + colWidths.M });
      doc.rect(colPositions.D, currentY, colWidths.D + colWidths.E + colWidths.F + colWidths.G + colWidths.H + colWidths.I + colWidths.J + colWidths.K + colWidths.L + colWidths.M, 15).stroke();
      currentY += 15;

      // Table headers
      const tableStartY = currentY;
      const headers = [
        'NPF #', 'EMPLOYEE NAME', 'TRANSACTION TYPE',
        'Employee', 'Employer', 'Employee', 'Employer', 'Employee', 'Employer',
        'Employee', 'Employer', 'Employee', 'Employer', 'TOTAL'
      ];
      doc.setFillColor(211, 211, 211); // ARGB FFD3D3D3
      ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N'].forEach((col, i) => {
        doc.rect(colPositions[col], currentY, colWidths[col], 20, 'F').stroke();
        doc.text(headers[i], colPositions[col] + colWidths[col] / 2, currentY + 14, { align: 'center', maxWidth: colWidths[col] - 10 });
      });
      currentY += 20;

      // Subheaders (1–5)
      ['D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N'].forEach((col, i) => {
        doc.rect(colPositions[col], currentY, colWidths[col], 20, 'F').stroke();
        const text = i < 10 ? (`${i % 2 === 0 ? Math.floor(i / 2) + 1 : ''}`) : 'TOTAL';
        doc.text(text, colPositions[col] + colWidths[col] / 2, currentY + 14, { align: 'center', maxWidth: colWidths[col] - 10 });
      });
      doc.rect(colPositions.D, currentY, colWidths.D + colWidths.E, 20, 'S');
      doc.rect(colPositions.F, currentY, colWidths.F + colWidths.G, 20, 'S');
      doc.rect(colPositions.H, currentY, colWidths.H + colWidths.I, 20, 'S');
      doc.rect(colPositions.J, currentY, colWidths.J + colWidths.K, 20, 'S');
      doc.rect(colPositions.L, currentY, colWidths.L + colWidths.M, 20, 'S');
      currentY += 20;

      // Process payslips
      const processedData = processPayslipsForNPF(payslips, periodType);
      let totalEmployeeContributions = [0, 0, 0, 0, 0];
      let totalEmployerContributions = [0, 0, 0, 0, 0];
      let overallTotal = 0;

      // Add employee contribution rows
      processedData.employees.slice(0, payslipsToShow).forEach((employee) => {
        const rowValues = [
          employee.npfNumber,
          employee.name,
          'Compulsory',
          ...employee.periods.flatMap((p) => [
            p.employeeContribution === 0 ? '-' : p.employeeContribution.toFixed(2),
            p.employerContribution === 0 ? '-' : p.employerContribution.toFixed(2),
          ]),
        ];
        let employeeTotal = 0;
        for (let i = 0; i < 5; i++) {
          totalEmployeeContributions[i] += employee.periods[i].employeeContribution;
          totalEmployerContributions[i] += employee.periods[i].employerContribution;
          employeeTotal += employee.periods[i].employeeContribution + employee.periods[i].employerContribution;
        }
        rowValues.push(employeeTotal === 0 ? '-' : employeeTotal.toFixed(2));
        overallTotal += employeeTotal;

        ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N'].forEach((col, i) => {
          doc.rect(colPositions[col], currentY, colWidths[col], 15).stroke();
          doc.text(
            rowValues[i],
            colPositions[col] + (i >= 3 ? colWidths[col] - 5 : 5),
            currentY + 10,
            { align: i >= 3 ? 'right' : i === 1 ? 'left' : 'center', maxWidth: colWidths[col] - 10 }
          );
        });
        currentY += 15;
      });

      // Add empty rows
      for (let i = processedData.employees.length; i < payslipsToShow + 3; i++) {
        const rowValues = ['', '', '', '-', '-', '-', '-', '-', '-', '-', '-', '-', '-', '-'];
        ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N'].forEach((col, i) => {
          doc.rect(colPositions[col], currentY, colWidths[col], 15).stroke();
          doc.text(
            rowValues[i],
            colPositions[col] + (i >= 3 ? colWidths[col] - 5 : 5),
            currentY + 10,
            { align: i >= 3 ? 'right' : i === 1 ? 'left' : 'center', maxWidth: colWidths[col] - 10 }
          );
        });
        currentY += 15;
      }

      // Total compulsory row
      doc.setFont('Calibri', 'bold');
      doc.setFillColor(211, 211, 211);
      const totalCompulsoryValues = ['TOTAL COMPULSORY', '', '', ...totalEmployeeContributions.map((v, i) => [v === 0 ? '-' : v.toFixed(2), totalEmployerContributions[i] === 0 ? '-' : totalEmployerContributions[i].toFixed(2)]).flat(), overallTotal === 0 ? '-' : overallTotal.toFixed(2)];
      ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N'].forEach((col, i) => {
        doc.rect(colPositions[col], currentY, colWidths[col], 15, 'F').stroke();
        doc.text(
          totalCompulsoryValues[i],
          colPositions[col] + (i >= 3 ? colWidths[col] - 5 : 5),
          currentY + 10,
          { align: i >= 3 ? 'right' : i === 1 ? 'left' : 'left', maxWidth: colWidths[col] - 10 }
        );
      });
      currentY += 15;

      // Space
      currentY += 15;

      // Loan Repayments section
      doc.setFont('Calibri', 'bold');
      doc.setFillColor(255, 255, 255);
      doc.text('Loan Repayments', colPositions.A + 5, currentY + 10, { align: 'left', maxWidth: colWidths.A });
      doc.text('SL', colPositions.C + colWidths.C / 2, currentY + 10, { align: 'center', maxWidth: colWidths.C });
      doc.rect(colPositions.A, currentY, colWidths.A, 15).stroke();
      doc.rect(colPositions.C, currentY, colWidths.C, 15).stroke();
      currentY += 15;

      // Total loan repayments
      doc.rect(colPositions.A, currentY, colWidths.A, 15, 'F').stroke();
      doc.rect(colPositions.D, currentY, colWidths.D, 15, 'F').stroke();
      doc.text('TOTAL LOAN REPAYMENTS', colPositions.A + 5, currentY + 10, { align: 'left', maxWidth: colWidths.A });
      doc.text('0.00', colPositions.D + colWidths.D - 5, currentY + 10, { align: 'right', maxWidth: colWidths.D });
      currentY += 15;

      // Space
      currentY += 15;

      // Voluntary payments section
      let totalVoluntary = 0;
      doc.text('Voluntary Payments', colPositions.A + 5, currentY + 10, { align: 'left', maxWidth: colWidths.A });
      doc.text('Voluntary-Self', colPositions.C + colWidths.C / 2, currentY + 10, { align: 'center', maxWidth: colWidths.C });
      doc.rect(colPositions.A, currentY, colWidths.A, 15).stroke();
      doc.rect(colPositions.C, currentY, colWidths.C, 15).stroke();
      currentY += 15;

      if (processedData.voluntaryPayments.length > 0) {
        processedData.voluntaryPayments.forEach((payment) => {
          doc.setFont('Calibri', 'normal');
          doc.rect(colPositions.A, currentY, colWidths.A, 15).stroke();
          doc.rect(colPositions.B, currentY, colWidths.B, 15).stroke();
          doc.rect(colPositions.D, currentY, colWidths.D, 15).stroke();
          doc.text(payment.npfNumber, colPositions.A + colWidths.A / 2, currentY + 10, { align: 'center', maxWidth: colWidths.A });
          doc.text(doc.splitTextToSize(payment.name, colWidths.B - 10), colPositions.B + 5, currentY + 10, { align: 'left' });
          doc.text(payment.amount.toFixed(2), colPositions.D + colWidths.D - 5, currentY + 10, { align: 'right', maxWidth: colWidths.D });
          totalVoluntary += payment.amount;
          currentY += 15;
        });
      }

      // Total voluntary payments
      doc.setFont('Calibri', 'bold');
      doc.rect(colPositions.A, currentY, colWidths.A, 15, 'F').stroke();
      doc.rect(colPositions.D, currentY, colWidths.D, 15, 'F').stroke();
      doc.text('TOTAL VOLUNTARY PAYMENTS', colPositions.A + 5, currentY + 10, { align: 'left', maxWidth: colWidths.A });
      doc.text(totalVoluntary === 0 ? '0.00' : totalVoluntary.toFixed(2), colPositions.D + colWidths.D - 5, currentY + 10, { align: 'right', maxWidth: colWidths.D });
      currentY += 15;

      // Draw vertical table lines
      ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N'].forEach((col) => {
        doc.line(colPositions[col], tableStartY, colPositions[col], tableStartY + 20 + 20 + (payslipsToShow + 3) * 15);
      });
      doc.line(colPositions.N + colWidths.N, tableStartY, colPositions.N + colWidths.N, tableStartY + 20 + 20 + (payslipsToShow + 3) * 15);

      // Scale content if necessary
      if (currentY > pageHeight - margin) {
        console.warn('Content exceeds page height; scaling to fit.');
        const scaleFactor = (pageHeight - 2 * margin) / (currentY - margin);
        doc.scale(scaleFactor, scaleFactor, { origin: [margin, margin] });
      }

      // Generate PDF buffer
      const pdfBuffer = Buffer.from(doc.output('arraybuffer'));
      console.log('PDF generation completed successfully, buffer size:', pdfBuffer.byteLength);
      resolve(pdfBuffer);
    } catch (error) {
      console.error('CRITICAL ERROR in createNPFContributionPDF:', error.message);
      reject(new Error(`NPF Contribution PDF Creation Failed: ${error.message}`));
    }
  });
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
  const maxPeriods = periodType.toLowerCase() === 'monthly' ? 2 : periodType.toLowerCase() === 'fortnightly' ? 2 : 5;

  payslips.forEach((payslip) => {
    const employeeId = payslip.employeeId;
    const npfNumber = payslip.npfNumber || payslip.employeeId;
    const employeeName = payslip.employeeName;
    const periodIndex = getPeriodIndex(payslip, periodType);

    if (periodIndex < 0 || periodIndex >= maxPeriods) return;

    const employeeContribution = payslip.payrollBreakdown.deductions.npf || 0;
    const employerContribution = payslip.payrollBreakdown.employerContributions.npf || 0;

    if (!employeeMap.has(employeeId)) {
      employeeMap.set(employeeId, {
        id: employeeId,
        npfNumber,
        name: employeeName,
        periods: Array(5).fill(null).map(() => ({ employeeContribution: 0, employerContribution: 0 })),
      });
    }

    const employee = employeeMap.get(employeeId);
    employee.periods[periodIndex].employeeContribution += employeeContribution;
    employee.periods[periodIndex].employerContribution += employerContribution;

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
    case 'monthly':
    case 'fortnightly':
      return Math.min(Math.floor((payslip.weekNo - 1) / 2), 1);
    case 'weekly':
      return Math.min(payslip.weekNo - 1, 4);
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
    const employerContribution = payslip.payrollBreakdown.employerContributions.npf || 0;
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
