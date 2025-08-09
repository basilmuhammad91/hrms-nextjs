import { jsPDF } from 'jspdf';

// Add Arial font (requires Arial TTF file; alternatively, adjust Helvetica metrics)
// import 'path/to/arial.js'; // Ensure Arial font is included in the project

export async function createP4PDFTemplate({
  month,
  year,
  payslips,
  periodType,
  EmployerDetails
}) {
  return new Promise((resolve, reject) => {
    try {
      console.log("Starting P4 PDF template creation...");
      console.log(`Creating P4 template for ${month}-${year} with ${payslips?.length || 0} payslips`);

      // Validate inputs
      if (!month || !year) throw new Error("Month and year are required");
      if (!payslips || !Array.isArray(payslips)) throw new Error("Payslips must be an array");
      if (!periodType) throw new Error("Period type is required");
      if (!EmployerDetails?.businessName) throw new Error("EmployerDetails with businessName is required");

      // Initialize jsPDF
      const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'pt',
        format: 'a4',
      });

      const pageWidth = doc.internal.pageSize.width; // 842pt
      const pageHeight = doc.internal.pageSize.height; // 595pt
      const margin = 20; // Reduced from 30pt to save space
      let currentY = margin;

      // Column widths (converted from Excel units, 1 Excel unit ≈ 5.2pt)
      const colWidths = {
        A: 104, // 20 Excel units
        B: 62,  // 12 Excel units
        C: 78,  // 15 Excel units
        D: 52,  // 10 Excel units
        E: 52,
        F: 52,
        G: 73,  // 14 Excel units
        H: 52,
        I: 52,
        J: 52,
        K: 62,  // 12 Excel units
        L: 52,
        M: 52
      };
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
        M: margin + colWidths.A + colWidths.B + colWidths.C + colWidths.D + colWidths.E + colWidths.F + colWidths.G + colWidths.H + colWidths.I + colWidths.J + colWidths.K + colWidths.L
      };
      const totalTableWidth = Object.values(colWidths).reduce((sum, w) => sum + w, 0);

      // Calculate maximum payslip rows to fit on one page
      const rowHeight = 15; // 20 Excel points ≈ 15pt
      const headerHeight = 22.5; // Row 10: 30 Excel points ≈ 22.5pt
      const fixedContentHeight = (
        20 + // P4 text
        40 + // Logo space (reduced from 80pt)
        12 + // Title
        10 + // Subtitle
        22.5 + // Instructions
        12 + // Row 11
        12 + // Row 12
        12 + // Row 13
        22.5 + // Rows 14-15
        15 + // Totals row
        20 + // Gap before summary
        60 + // Summary (4 rows × 15pt)
        20 + // Gap before declaration
        30 + // Declaration (15pt + 15pt)
        20 + // Gap before signature
        30 + // Signature (2 rows × 15pt)
        20 + // Gap before eTax
        15 // eTax note
      );
      const availableHeight = pageHeight - 2 * margin - fixedContentHeight;
      const maxPayslipRows = Math.floor(availableHeight / rowHeight);
      const payslipsToShow = Math.min(payslips.length, maxPayslipRows - 3); // Reserve 3 empty rows

      // Set font to Arial (or Helvetica if Arial TTF not available)
      doc.setFont('Arial', 'normal'); // Requires Arial font added to jsPDF

      // P4 Text (Top Right)
      doc.setFontSize(24).setFont('Arial', 'bold');
      doc.text('P4', colPositions.K + colWidths.K - 5, currentY + 10, { align: 'right', maxWidth: colWidths.K });
      currentY += 20;

      // Logo space (reduced to save space)
      console.warn('Logo skipped to avoid file dependency issues');
      currentY += 40; // Reduced from 80pt

      // Title
      doc.setFontSize(16).setFont('Arial', 'bold');
      doc.text('SALARY & WAGE TAX AND SOURCE DEDUCTION PAYMENT RECORDS', pageWidth / 2, currentY + 9, { align: 'center', maxWidth: totalTableWidth });
      doc.setLineWidth(1.5); // Medium border
      doc.line(colPositions.A, currentY, colPositions.A, currentY + 12);
      doc.line(colPositions.M + colWidths.M, currentY, colPositions.M + colWidths.M, currentY + 12);
      doc.setLineWidth(0.5); // Reset to thin
      currentY += 12;

      // Subtitle
      doc.setFontSize(11).setFont('Arial', 'bold');
      doc.text('Tax Administration Act 2012', pageWidth / 2, currentY + 8, { align: 'center', maxWidth: totalTableWidth });
      doc.setLineWidth(1.5);
      doc.line(colPositions.A, currentY, colPositions.A, currentY + 10);
      doc.line(colPositions.M + colWidths.M, currentY, colPositions.M + colWidths.M, currentY + 10);
      doc.setLineWidth(0.5);
      currentY += 10;

      // Instructions
      doc.setFontSize(8).setFont('Arial', 'bold');
      doc.setFillColor(255, 255, 255);
      doc.rect(colPositions.A, currentY, totalTableWidth, 22.5, 'F');
      doc.setLineWidth(1.5);
      doc.rect(colPositions.A, currentY, totalTableWidth, 22.5);
      doc.line(colPositions.A, currentY, colPositions.A, currentY + 22.5);
      doc.line(colPositions.M + colWidths.M, currentY, colPositions.M + colWidths.M, currentY + 22.5);
      doc.setLineWidth(0.5);
      const instructionText = 'FILL IN THIS FORM MONTHLY AND SUBMIT TOGETHER WITH PAYMENT TO THE INLAND REVENUE SERVICES WITHIN 15 DAYS FROM THE END OF EACH MONTH';
      const splitInstruction = doc.splitTextToSize(instructionText, totalTableWidth - 10);
      doc.text(splitInstruction, pageWidth / 2, currentY + 6, { align: 'center' });
      currentY += 22.5;

      // Company Details - Row 11
      doc.setFontSize(9).setFont('Arial', 'bold');
      doc.rect(colPositions.A, currentY, colWidths.A + colWidths.B, 12).stroke();
      doc.text('PAYER / EMPLOYER:', colPositions.A + (colWidths.A + colWidths.B) / 2, currentY + 8, { align: 'center', maxWidth: colWidths.A + colWidths.B });
      doc.setLineWidth(1.5);
      doc.line(colPositions.A, currentY, colPositions.A, currentY + 12);
      doc.setLineWidth(0.5);
      doc.rect(colPositions.C, currentY, colWidths.C, 12).stroke();
      doc.text('NAME:', colPositions.C + colWidths.C / 2, currentY + 8, { align: 'center', maxWidth: colWidths.C });
      doc.setFillColor(204, 255, 204);
      doc.rect(colPositions.D, currentY, colWidths.D + colWidths.E + colWidths.F + colWidths.G, 12, 'F').stroke();
      doc.setFontSize(11);
      const businessName = EmployerDetails.businessName.toUpperCase() || 'N/A';
      const splitBusinessName = doc.splitTextToSize(businessName, colWidths.D + colWidths.E + colWidths.F + colWidths.G - 10);
      doc.text(splitBusinessName, colPositions.D + 5, currentY + 8, { align: 'left' });
      doc.setLineWidth(1.5);
      doc.line(colPositions.D, currentY, colPositions.D, currentY + 12);
      doc.setLineWidth(0.5);
      doc.setFillColor(255, 255, 255);
      doc.rect(colPositions.H, currentY, colWidths.H + colWidths.I + colWidths.J + colWidths.K, 12).stroke();
      doc.setFontSize(10);
      doc.text('PAYMENT FOR THE MONTH OF', colPositions.H + (colWidths.H + colWidths.I + colWidths.J + colWidths.K) / 2, currentY + 8, { align: 'center', maxWidth: colWidths.H + colWidths.I + colWidths.J + colWidths.K });
      doc.setLineWidth(1.5);
      doc.line(colPositions.H, currentY, colPositions.H, currentY + 12);
      doc.line(colPositions.M + colWidths.M, currentY, colPositions.M + colWidths.M, currentY + 12);
      doc.setLineWidth(0.5);
      currentY += 12;

      // Row 12
      doc.setFontSize(6).setFont('Arial', 'bold');
      doc.rect(colPositions.A, currentY, colWidths.A + colWidths.B, 12).stroke();
      doc.text('TAX IDENTIFICATION NUMBER ↓', colPositions.A + (colWidths.A + colWidths.B) / 2, currentY + 8, { align: 'center', maxWidth: colWidths.A + colWidths.B });
      doc.setLineWidth(1.5);
      doc.line(colPositions.A, currentY, colPositions.A, currentY + 12);
      doc.setLineWidth(0.5);
      doc.rect(colPositions.C, currentY, colWidths.C, 12).stroke();
      doc.text('ADDRESS:', colPositions.C + colWidths.C / 2, currentY + 8, { align: 'center', maxWidth: colWidths.C });
      doc.setFillColor(204, 255, 204);
      doc.rect(colPositions.D, currentY, colWidths.D + colWidths.E + colWidths.F + colWidths.G, 12, 'F').stroke();
      doc.setFontSize(11);
      const address = EmployerDetails.address.toUpperCase() || 'N/A';
      const splitAddress = doc.splitTextToSize(address, colWidths.D + colWidths.E + colWidths.F + colWidths.G - 10);
      doc.text(splitAddress, colPositions.D + 5, currentY + 8, { align: 'left' });
      doc.setLineWidth(1.5);
      doc.line(colPositions.D, currentY, colPositions.D, currentY + 12);
      doc.setLineWidth(0.5);
      doc.setFillColor(204, 255, 204);
      doc.rect(colPositions.H, currentY, colWidths.H + colWidths.I + colWidths.J + colWidths.K, 12, 'F').stroke();
      doc.setFontSize(10);
      doc.text(`${getMonthName(month)}-${year}`, colPositions.H + (colWidths.H + colWidths.I + colWidths.J + colWidths.K) / 2, currentY + 8, { align: 'center', maxWidth: colWidths.H + colWidths.I + colWidths.J + colWidths.K });
      doc.setLineWidth(1.5);
      doc.line(colPositions.H, currentY, colPositions.H, currentY + 12);
      doc.line(colPositions.M + colWidths.M, currentY, colPositions.M + colWidths.M, currentY + 12);
      doc.setLineWidth(0.5);
      currentY += 12;

      // Row 13
      doc.setFillColor(204, 255, 204);
      doc.rect(colPositions.A, currentY, colWidths.A + colWidths.B, 12, 'F').stroke();
      doc.setFontSize(13);
      doc.text('118920', colPositions.A + (colWidths.A + colWidths.B) / 2, currentY + 8, { align: 'center', maxWidth: colWidths.A + colWidths.B });
      doc.setLineWidth(1.5);
      doc.line(colPositions.A, currentY, colPositions.A, currentY + 12);
      doc.line(colPositions.C, currentY, colPositions.C, currentY + 12);
      doc.setLineWidth(0.5);
      doc.setFillColor(255, 255, 255);
      doc.rect(colPositions.D, currentY, colWidths.D + colWidths.E + colWidths.F + colWidths.G, 12).stroke();
      doc.setFontSize(9);
      doc.text('SALARY & WAGES/SOURCE DEDUCTION PAYMENT', colPositions.D + (colWidths.D + colWidths.E + colWidths.F + colWidths.G) / 2, currentY + 8, { align: 'center', maxWidth: colWidths.D + colWidths.E + colWidths.F + colWidths.G });
      doc.setLineWidth(1.5);
      doc.line(colPositions.D, currentY, colPositions.D, currentY + 12);
      doc.setLineWidth(0.5);
      doc.rect(colPositions.H, currentY, colWidths.H + colWidths.I + colWidths.J + colWidths.K, 12).stroke();
      doc.text('TAX DEDUCTIONS', colPositions.H + (colWidths.H + colWidths.I + colWidths.J + colWidths.K) / 2, currentY + 8, { align: 'center', maxWidth: colWidths.H + colWidths.I + colWidths.J + colWidths.K });
      doc.setLineWidth(1.5);
      doc.line(colPositions.H, currentY, colPositions.H, currentY + 12);
      doc.line(colPositions.M + colWidths.M, currentY, colPositions.M + colWidths.M, currentY + 12);
      doc.setLineWidth(0.5);
      currentY += 12;

      // Table Headers
      const tableStartY = currentY;
      // Row 14
      doc.setFontSize(9).setFont('Arial', 'bold');
      doc.setFillColor(255, 255, 255);
      ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M'].forEach(col => {
        doc.rect(colPositions[col], currentY, colWidths[col], 22.5).stroke();
      });
      doc.rect(colPositions.A, currentY, colWidths.A, 22.5).stroke();
      doc.rect(colPositions.B, currentY, colWidths.B, 22.5).stroke();
      doc.rect(colPositions.C, currentY, colWidths.C, 22.5).stroke();
      doc.rect(colPositions.D, currentY, colWidths.D + colWidths.E + colWidths.F + colWidths.G, 22.5).stroke();
      doc.rect(colPositions.H, currentY, colWidths.H + colWidths.I + colWidths.J + colWidths.K, 22.5).stroke();
      doc.text('NAME OF EMPLOYEES ↓', colPositions.A + colWidths.A / 2, currentY + 15, { align: 'center', maxWidth: colWidths.A });
      doc.text('NPF Number', colPositions.B + colWidths.B / 2, currentY + 15, { align: 'center', maxWidth: colWidths.B });
      doc.text('PAY PERIOD', colPositions.C + colWidths.C / 2, currentY + 15, { align: 'center', maxWidth: colWidths.C });
      doc.text('PAY PERIODS OF THE MONTH', colPositions.D + (colWidths.D + colWidths.E + colWidths.F + colWidths.G) / 2, currentY + 15, { align: 'center', maxWidth: colWidths.D + colWidths.E + colWidths.F + colWidths.G });
      doc.text('PAY PERIODS OF THE MONTH', colPositions.H + (colWidths.H + colWidths.I + colWidths.J + colWidths.K) / 2, currentY + 15, { align: 'center', maxWidth: colWidths.H + colWidths.I + colWidths.J + colWidths.K });
      ['A', 'B', 'C', 'D', 'G', 'H', 'K', 'L', 'M'].forEach(col => {
        doc.setLineWidth(1.5);
        doc.line(colPositions[col], currentY, colPositions[col], currentY + 22.5);
      });
      doc.line(colPositions.M + colWidths.M, currentY, colPositions.M + colWidths.M, currentY + 22.5);
      doc.setLineWidth(0.5);
      currentY += 7.5;

      // Row 15
      ['D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M'].forEach(col => {
        doc.rect(colPositions[col], currentY, colWidths[col], 15).stroke();
      });
      doc.text('1', colPositions.D + colWidths.D / 2, currentY + 10, { align: 'center', maxWidth: colWidths.D });
      doc.text('2', colPositions.E + colWidths.E / 2, currentY + 10, { align: 'center', maxWidth: colWidths.E });
      doc.text('3', colPositions.F + colWidths.F / 2, currentY + 10, { align: 'center', maxWidth: colWidths.F });
      doc.text('TOTAL', colPositions.G + colWidths.G / 2, currentY + 10, { align: 'center', maxWidth: colWidths.G });
      doc.text('1', colPositions.H + colWidths.H / 2, currentY + 10, { align: 'center', maxWidth: colWidths.H });
      doc.text('2', colPositions.I + colWidths.I / 2, currentY + 10, { align: 'center', maxWidth: colWidths.I });
      doc.text('3', colPositions.J + colWidths.J / 2, currentY + 10, { align: 'center', maxWidth: colWidths.J });
      doc.text('TOTAL TAX', colPositions.K + colWidths.K / 2, currentY + 10, { align: 'center', maxWidth: colWidths.K });
      doc.setFontSize(8);
      doc.text('NPF (10%)', colPositions.L + colWidths.L / 2, currentY + 10, { align: 'center', maxWidth: colWidths.L });
      doc.text('ACC (1%)', colPositions.M + colWidths.M / 2, currentY + 10, { align: 'center', maxWidth: colWidths.M });
      ['D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M'].forEach(col => {
        doc.setLineWidth(1.5);
        doc.line(colPositions[col], currentY, colPositions[col], currentY + 15);
      });
      doc.line(colPositions.M + colWidths.M, currentY, colPositions.M + colWidths.M, currentY + 15);
      doc.setLineWidth(0.5);
      currentY += 15;

      // Data Rows
      doc.setFontSize(9).setFont('Arial', 'normal');
      let totalGrossPay = 0, totalTax = 0, totalNPF = 0, totalACC = 0;
      let totalPerPayPeriod = 0, totalPerPayPeriod2 = 0, totalPerPayPeriod3 = 0;
      let totalPerTaxPeriod = 0, totalPerTaxPeriod2 = 0, totalPerTaxPeriod3 = 0;

      payslips.slice(0, payslipsToShow).forEach((payslip, index) => {
        const grossPay = payslip.payrollBreakdown?.grossPay || 0;
        const paye = payslip.payrollBreakdown?.deductions?.paye || 0;
        const npf = grossPay * 0.1;
        const acc = grossPay * 0.01;
        const periodsInMonth = periodType === 'weekly' ? 4 : periodType === 'fortnightly' ? 2 : 2;
        const payPerPeriod = grossPay / periodsInMonth;
        const taxPerPeriod = paye / periodsInMonth;

        totalGrossPay += grossPay;
        totalTax += paye;
        totalNPF += npf;
        totalACC += acc;
        totalPerPayPeriod += payPerPeriod;
        totalPerPayPeriod2 += periodsInMonth >= 2 ? payPerPeriod : 0;
        totalPerPayPeriod3 += periodsInMonth >= 3 ? payPerPeriod : 0;
        totalPerTaxPeriod += taxPerPeriod;
        totalPerTaxPeriod2 += periodsInMonth >= 2 ? taxPerPeriod : 0;
        totalPerTaxPeriod3 += periodsInMonth >= 3 ? taxPerPeriod : 0;

        ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M'].forEach(col => {
          doc.rect(colPositions[col], currentY, colWidths[col], 15).stroke();
        });
        doc.setFillColor(204, 255, 204);
        ['A', 'B', 'C', 'D', 'E', 'F', 'G'].forEach(col => {
          doc.rect(colPositions[col], currentY, colWidths[col], 15, 'F');
        });
        const employeeName = doc.splitTextToSize(payslip.employeeName || '', colWidths.A - 10);
        doc.text(employeeName, colPositions.A + 5, currentY + 8, { align: 'left' });
        doc.text(payslip.npfNumber || payslip.employeeId || '', colPositions.B + colWidths.B / 2, currentY + 8, { align: 'center', maxWidth: colWidths.B });
        doc.text('Fortnightly', colPositions.C + colWidths.C / 2, currentY + 8, { align: 'center', maxWidth: colWidths.C });
        doc.text(payPerPeriod ? payPerPeriod.toFixed(2) : '-', colPositions.D + colWidths.D - 5, currentY + 8, { align: 'right', maxWidth: colWidths.D });
        doc.text(periodsInMonth >= 2 ? payPerPeriod.toFixed(2) : '-', colPositions.E + colWidths.E - 5, currentY + 8, { align: 'right', maxWidth: colWidths.E });
        doc.text(periodsInMonth >= 3 ? payPerPeriod.toFixed(2) : '-', colPositions.F + colWidths.F - 5, currentY + 8, { align: 'right', maxWidth: colWidths.F });
        doc.text(grossPay.toFixed(2), colPositions.G + colWidths.G - 5, currentY + 8, { align: 'right', maxWidth: colWidths.G });
        doc.text(taxPerPeriod ? taxPerPeriod.toFixed(2) : '-', colPositions.H + colWidths.H - 5, currentY + 8, { align: 'right', maxWidth: colWidths.H });
        doc.text(periodsInMonth >= 2 ? taxPerPeriod.toFixed(2) : '-', colPositions.I + colWidths.I - 5, currentY + 8, { align: 'right', maxWidth: colWidths.I });
        doc.text(periodsInMonth >= 3 ? taxPerPeriod.toFixed(2) : '-', colPositions.J + colWidths.J - 5, currentY + 8, { align: 'right', maxWidth: colWidths.J });
        doc.text(paye.toFixed(2), colPositions.K + colWidths.K - 5, currentY + 8, { align: 'right', maxWidth: colWidths.K });
        doc.text(npf.toFixed(2), colPositions.L + colWidths.L - 5, currentY + 8, { align: 'right', maxWidth: colWidths.L });
        doc.text(acc.toFixed(2), colPositions.M + colWidths.M - 5, currentY + 8, { align: 'right', maxWidth: colWidths.M });
        ['A', 'B', 'C', 'G', 'K'].forEach(col => {
          doc.setLineWidth(1.5);
          doc.line(colPositions[col], currentY, colPositions[col], currentY + 15);
        });
        doc.line(colPositions.M + colWidths.M, currentY, colPositions.M + colWidths.M, currentY + 15);
        doc.setLineWidth(0.5);
        currentY += 15;
      });

      // Empty Rows
      for (let i = 0; i < 3; i++) {
        ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M'].forEach(col => {
          doc.rect(colPositions[col], currentY, colWidths[col], 15).stroke();
        });
        doc.setFillColor(204, 255, 204);
        ['A', 'B', 'C', 'D', 'E', 'F', 'G'].forEach(col => {
          doc.rect(colPositions[col], currentY, colWidths[col], 15, 'F');
        });
        ['D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M'].forEach(col => {
          doc.text('-', colPositions[col] + colWidths[col] - 5, currentY + 8, { align: 'right', maxWidth: colWidths[col] });
        });
        ['A', 'B', 'C', 'G', 'K'].forEach(col => {
          doc.setLineWidth(1.5);
          doc.line(colPositions[col], currentY, colPositions[col], currentY + 15);
        });
        doc.line(colPositions.M + colWidths.M, currentY, colPositions.M + colWidths.M, currentY + 15);
        doc.setLineWidth(0.5);
        currentY += 15;
      }

      // Totals Row
      doc.setFontSize(9).setFont('Arial', 'bold');
      ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M'].forEach(col => {
        doc.rect(colPositions[col], currentY, colWidths[col], 15).stroke();
      });
      doc.setFillColor(255, 255, 255);
      ['A', 'B'].forEach(col => {
        doc.rect(colPositions[col], currentY, colWidths[col], 15, 'F');
      });
      const values = {
        D: totalPerPayPeriod, E: totalPerPayPeriod2, F: totalPerPayPeriod3, G: totalGrossPay,
        H: totalPerTaxPeriod, I: totalPerTaxPeriod2, J: totalPerTaxPeriod3, K: totalTax,
        L: totalNPF, M: totalACC
      };
      ['D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M'].forEach(col => {
        doc.text(values[col] ? values[col].toFixed(2) : '-', colPositions[col] + colWidths[col] - 5, currentY + 8, { align: 'right', maxWidth: colWidths[col] });
      });
      ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M'].forEach(col => {
        doc.setLineWidth(1.5);
        doc.line(colPositions[col], currentY, colPositions[col], currentY + 15);
      });
      doc.line(colPositions.M + colWidths.M, currentY, colPositions.M + colWidths.M, currentY + 15);
      doc.setLineWidth(0.5);
      currentY += 15;

      // Draw vertical table lines
      ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M'].forEach(col => {
        doc.setLineWidth(1.5);
        doc.line(colPositions[col], tableStartY, colPositions[col], currentY);
      });
      doc.line(colPositions.M + colWidths.M, tableStartY, colPositions.M + colWidths.M, currentY);
      doc.setLineWidth(0.5);

      // Summary Section
      currentY += 20;
      const summaryStartY = currentY;
      doc.setFontSize(10).setFont('Arial', 'bold');
      doc.rect(colPositions.A, currentY, colWidths.A + colWidths.B + colWidths.C + colWidths.D, 15).stroke();
      doc.text('TOTAL GROSS PAY FROM', colPositions.A + 5, currentY + 10, { align: 'left', maxWidth: colWidths.A + colWidths.B + colWidths.C + colWidths.D });
      doc.setLineWidth(1.5);
      doc.line(colPositions.A, currentY, colPositions.A, currentY + 15);
      doc.setLineWidth(0.5);
      doc.rect(colPositions.I, currentY, colWidths.I + colWidths.J, 15).stroke();
      doc.text('Total Tax to Pay', colPositions.I + colWidths.I + colWidths.J - 5, currentY + 10, { align: 'right', maxWidth: colWidths.I + colWidths.J });
      doc.setFillColor(216, 216, 216);
      doc.rect(colPositions.K, currentY, colWidths.K, 15, 'F').stroke();
      doc.text(`$${totalTax.toFixed(2)}`, colPositions.K + colWidths.K - 5, currentY + 10, { align: 'right', maxWidth: colWidths.K });
      doc.setLineWidth(1.5);
      doc.line(colPositions.M + colWidths.M, currentY, colPositions.M + colWidths.M, currentY + 15);
      doc.setLineWidth(0.5);
      currentY += 15;

      doc.setFontSize(9).setFont('Arial', 'normal');
      doc.text('PREVIOUS PERIODS', colPositions.A + 5, currentY + 10, { align: 'left', maxWidth: colWidths.A });
      doc.setLineWidth(1.5);
      doc.line(colPositions.A, currentY, colPositions.A, currentY + 15);
      doc.setLineWidth(0.5);
      doc.setFillColor(204, 255, 204);
      doc.rect(colPositions.C, currentY, colWidths.C + colWidths.D, 15, 'F').stroke();
      doc.setLineWidth(1.5);
      doc.line(colPositions.M + colWidths.M, currentY, colPositions.M + colWidths.M, currentY + 15);
      doc.setLineWidth(0.5);
      currentY += 15;

      doc.text('THIS MONTH', colPositions.A + 5, currentY + 10, { align: 'left', maxWidth: colWidths.A });
      doc.setLineWidth(1.5);
      doc.line(colPositions.A, currentY, colPositions.A, currentY + 15);
      doc.setLineWidth(0.5);
      doc.setFillColor(255, 255, 255);
      doc.rect(colPositions.C, currentY, colWidths.C + colWidths.D, 15, 'F').stroke();
      doc.text(`$${totalGrossPay.toFixed(2)}`, colPositions.C + colWidths.C + colWidths.D - 5, currentY + 10, { align: 'right', maxWidth: colWidths.C + colWidths.D });
      doc.setLineWidth(1.5);
      doc.line(colPositions.M + colWidths.M, currentY, colPositions.M + colWidths.M, currentY + 15);
      doc.setLineWidth(0.5);
      currentY += 15;

      doc.text('TOTAL YEAR TO DATE', colPositions.A + 5, currentY + 10, { align: 'left', maxWidth: colWidths.A });
      doc.setLineWidth(1.5);
      doc.line(colPositions.A, currentY, colPositions.A, currentY + 15);
      doc.setLineWidth(0.5);
      doc.setFillColor(255, 255, 255);
      doc.rect(colPositions.C, currentY, colWidths.C + colWidths.D, 15, 'F').stroke();
      doc.text(`$${totalGrossPay.toFixed(2)}`, colPositions.C + colWidths.C + colWidths.D - 5, currentY + 10, { align: 'right', maxWidth: colWidths.C + colWidths.D });
      doc.setLineWidth(1.5);
      doc.line(colPositions.M + colWidths.M, currentY, colPositions.M + colWidths.M, currentY + 15);
      doc.setLineWidth(0.5);
      currentY += 15;

      doc.text('TAX PAID THIS MONTHS', colPositions.A + 5, currentY + 10, { align: 'left', maxWidth: colWidths.A });
      doc.setLineWidth(1.5);
      doc.line(colPositions.A, currentY, colPositions.A, currentY + 15);
      doc.setLineWidth(0.5);
      doc.setFillColor(255, 255, 255);
      doc.rect(colPositions.C, currentY, colWidths.C + colWidths.D, 15, 'F').stroke();
      doc.text(`$${totalTax.toFixed(2)}`, colPositions.C + colWidths.C + colWidths.D - 5, currentY + 10, { align: 'right', maxWidth: colWidths.C + colWidths.D });
      doc.setLineWidth(1.5);
      doc.line(colPositions.M + colWidths.M, currentY, colPositions.M + colWidths.M, currentY + 15);
      doc.setLineWidth(0.5);
      currentY += 15;

      // Declaration
      currentY += 20;
      doc.setFontSize(10).setFont('Arial', 'bold');
      doc.setFillColor(255, 255, 255);
      doc.rect(colPositions.A, currentY, totalTableWidth, 15).stroke();
      doc.text('DECLARATION:', colPositions.A + 5, currentY + 10, { align: 'left', maxWidth: totalTableWidth });
      doc.setLineWidth(1.5);
      doc.line(colPositions.A, currentY, colPositions.A, currentY + 15);
      doc.line(colPositions.M + colWidths.M, currentY, colPositions.M + colWidths.M, currentY + 15);
      doc.setLineWidth(0.5);
      currentY += 15;

      doc.setFontSize(9).setFont('Arial', 'italic');
      doc.rect(colPositions.A, currentY, colWidths.A + colWidths.B + colWidths.C + colWidths.D + colWidths.E + colWidths.F + colWidths.G + colWidths.H + colWidths.I + colWidths.J, 15).stroke();
      const declarationText = 'I solemnly declare that the information provided in this form are true and correct; and I understand that any misleading or false information is an offence under the Tax Administration Act 2012';
      const splitDeclaration = doc.splitTextToSize(declarationText, colWidths.A + colWidths.B + colWidths.C + colWidths.D + colWidths.E + colWidths.F + colWidths.G + colWidths.H + colWidths.I + colWidths.J - 10);
      doc.text(splitDeclaration, colPositions.A + 5, currentY + 10, { align: 'left' });
      doc.setLineWidth(1.5);
      doc.line(colPositions.A, currentY, colPositions.A, currentY + 15);
      doc.setLineWidth(0.5);
      doc.line(colPositions.K, currentY, colPositions.K, currentY + 15);
      currentY += 15;

      // Signature
      currentY += 20;
      doc.setFontSize(10).setFont('Arial', 'bold');
      doc.text('SIGNATURE OF EMPLOYER', colPositions.A + 5, currentY + 10, { align: 'left', maxWidth: colWidths.A });
      doc.setLineWidth(1.5);
      doc.line(colPositions.A, currentY, colPositions.A, currentY + 15);
      doc.setLineWidth(0.5);
      doc.setFillColor(204, 255, 204);
      doc.rect(colPositions.C, currentY, colWidths.C + colWidths.D + colWidths.E + colWidths.F, 15, 'F').stroke();
      doc.setLineWidth(1.5);
      doc.line(colPositions.M + colWidths.M, currentY, colPositions.M + colWidths.M, currentY + 15);
      doc.setLineWidth(0.5);
      currentY += 15;

      doc.text('DESIGNATION', colPositions.A + 5, currentY + 10, { align: 'left', maxWidth: colWidths.A });
      doc.setLineWidth(1.5);
      doc.line(colPositions.A, currentY, colPositions.A, currentY + 15);
      doc.setLineWidth(0.5);
      doc.rect(colPositions.C, currentY, colWidths.C + colWidths.D + colWidths.E + colWidths.F, 15, 'F').stroke();
      doc.setLineWidth(1.5);
      doc.line(colPositions.M + colWidths.M, currentY, colPositions.M + colWidths.M, currentY + 15);
      doc.setLineWidth(0.5);
      currentY += 15;

      // eTax Note
      currentY += 20;
      doc.setFontSize(9).setFont('Arial', 'bold');
      doc.setFillColor(216, 216, 216);
      doc.rect(colPositions.A, currentY, totalTableWidth, 15, 'F').stroke();
      const etaxText = 'You can now file your PAYE, VAGST and Income Tax Returns Online. Register for Samoa eTax at set.revenue.gov.ws';
      const splitEtax = doc.splitTextToSize(etaxText, totalTableWidth - 10);
      doc.text(splitEtax, pageWidth / 2, currentY + 10, { align: 'center' });
      doc.setLineWidth(1.5);
      doc.line(colPositions.A, currentY, colPositions.A, currentY + 15);
      doc.line(colPositions.M + colWidths.M, currentY, colPositions.M + colWidths.M, currentY + 15);
      doc.setLineWidth(0.5);
      currentY += 15;

      // Scale content if necessary to fit on one page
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
      console.error('CRITICAL ERROR in createP4PDFTemplate:', error.message);
      reject(new Error(`P4 PDF Template Creation Failed: ${error.message}`));
    }
  });
}

function getMonthName(month) {
  const monthNames = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ];
  return monthNames[month - 1] || '';
}