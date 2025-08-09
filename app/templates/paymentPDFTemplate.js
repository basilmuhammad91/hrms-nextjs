import { jsPDF } from 'jspdf';

export async function createPaymentPDFTemplate({
  month,
  year,
  payslips,
  periodType,
  EmployerDetails,
  employeeDetails
}) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'pt',
        format: 'a4',
      });

      console.log('Generating Payment PDF for payslips:', payslips?.length || 0);

      // Set up document dimensions
      const pageWidth = doc.internal.pageSize.width; // 842pt
      const pageHeight = doc.internal.pageSize.height; // 595pt
      const margin = 30;
      let currentY = margin;

      // Define column widths (scaled from Excel)
      const colWidths = {
        A: 160, // Employee
        B: 80,  // Payment Method
        C: 80, // Bank Name
        D: 120, // Account Number
        E: 160, // Account Type
        F: 80,  // Net Amount
        G: 80   // Rounded Amount
      };
      const colPositions = {
        A: margin,
        B: margin + colWidths.A,
        C: margin + colWidths.A + colWidths.B,
        D: margin + colWidths.A + colWidths.B + colWidths.C,
        E: margin + colWidths.A + colWidths.B + colWidths.C + colWidths.D,
        F: margin + colWidths.A + colWidths.B + colWidths.C + colWidths.D + colWidths.E,
        G: margin + colWidths.A + colWidths.B + colWidths.C + colWidths.D + colWidths.E + colWidths.F
      };
      const totalTableWidth = colWidths.A + colWidths.B + colWidths.C + colWidths.D + colWidths.E + colWidths.F + colWidths.G;

      // Title
      doc.setFontSize(14).setFont('helvetica', 'bold');
      doc.text('EMPLOYEE PAYMENT DETAILS', pageWidth / 2, currentY + 10, { align: 'center' });
      currentY += 30; // Matches Excel row height + spacing

      // Employer Details
      doc.setFontSize(10).setFont('helvetica', 'bold');
      doc.text('Employer:', colPositions.A, currentY);
      doc.setFont('helvetica', 'normal').text(EmployerDetails?.npfNumber || 'N/A', colPositions.A + 70, currentY);
      currentY += 15;

      doc.setFont('helvetica', 'bold').text('Name:', colPositions.A, currentY);
      doc.setFont('helvetica', 'normal').text((EmployerDetails?.businessName || 'N/A').toUpperCase(), colPositions.A + 70, currentY);
      currentY += 15;

      doc.setFont('helvetica', 'bold').text('Address:', colPositions.A, currentY);
      doc.setFont('helvetica', 'normal').text((EmployerDetails?.address || 'N/A').toUpperCase(), colPositions.A + 70, currentY);
      currentY += 15;

      doc.setFont('helvetica', 'bold').text('Contact:', colPositions.A, currentY);
      const contactName = `${EmployerDetails?.cpFirstName || ''} ${EmployerDetails?.cpMiddleName || ''} ${EmployerDetails?.cpSurname || ''}`.trim().toUpperCase() || 'N/A';
      doc.setFont('helvetica', 'normal').text(contactName, colPositions.A + 70, currentY);
      currentY += 30;

      // Payment Period
      const periodText = periodType === 'monthly' ? 'Month' : periodType === 'fortnightly' ? 'Fortnight' : 'Week';
      doc.setFontSize(12).setFont('helvetica', 'bold');
      doc.text(`PAYMENT DETAILS - ${periodText}: ${month}-${year}`, pageWidth / 2, currentY + 10, { align: 'center' });
      currentY += 30;

      // Column Headers
      const tableStartY = currentY;
      doc.setFontSize(12).setFont('helvetica', 'bold');
      doc.setFillColor(240, 240, 240);
      ['A', 'B', 'C', 'D', 'E', 'F', 'G'].forEach((col) => {
        doc.rect(colPositions[col], currentY, colWidths[col], 20).stroke();
      });
      doc.rect(colPositions.A, currentY, colWidths.A, 20, 'F');
      doc.rect(colPositions.B, currentY, colWidths.B + colWidths.C + colWidths.D + colWidths.E, 20, 'F');
      doc.rect(colPositions.F, currentY, colWidths.F, 20, 'F');
      doc.rect(colPositions.G, currentY, colWidths.G, 20, 'F');
    //   doc.text('Employee', colPositions.A + colWidths.A / 2, currentY + 20, { align: 'center', maxWidth: colWidths.A - 10 });
      doc.text('Payment Method', colPositions.B + (colWidths.B + colWidths.C + colWidths.D + colWidths.E) / 2, currentY + 15, { align: 'center', maxWidth: colWidths.B + colWidths.C + colWidths.D + colWidths.E - 10 });
    //   doc.text('Net Amount', colPositions.F + colWidths.F / 2, currentY + 20, { align: 'center', maxWidth: colWidths.F - 10 });
    //   doc.text('Rounded Amount', colPositions.G + colWidths.G / 2, currentY + 20, { align: 'center', maxWidth: colWidths.G - 10 });
      currentY += 20;

      // Sub-headers
      doc.setFontSize(10).setFont('helvetica', 'bold');
      doc.setFillColor(240, 240, 240);
      ['B', 'C', 'D', 'E'].forEach((col) => {
        doc.rect(colPositions[col], currentY, colWidths[col], 20).stroke();
      });
      doc.rect(colPositions.A, currentY, colWidths.A, 20, 'F');
      doc.rect(colPositions.F, currentY, colWidths.F, 20, 'F');
      doc.rect(colPositions.G, currentY, colWidths.G, 20, 'F');
     doc.rect(colPositions.B, currentY, colWidths.B + colWidths.C + colWidths.D + colWidths.E, 20, 'F');
      doc.text('Employee', colPositions.A + colWidths.A / 2, currentY + 4, { align: 'center', maxWidth: colWidths.A - 10 });
      doc.text('Net Amount', colPositions.F + colWidths.F / 2, currentY + 4, { align: 'center', maxWidth: colWidths.F - 10 });
      doc.text('Rounded Amount', colPositions.G + colWidths.G / 2, currentY + 4, { align: 'center', maxWidth: colWidths.G - 10 }); 
     doc.text('Method', colPositions.B + colWidths.B / 2, currentY + 15, { align: 'center', maxWidth: colWidths.B - 10 });
      doc.text('Bank Name', colPositions.C + colWidths.C / 2, currentY + 15, { align: 'center', maxWidth: colWidths.C - 10 });
      doc.text('Account Number', colPositions.D + colWidths.D / 2, currentY + 15, { align: 'center', maxWidth: colWidths.D - 10 });
      doc.text('Account Type', colPositions.E + colWidths.E / 2, currentY + 15, { align: 'center', maxWidth: colWidths.E - 10 });
      currentY += 20;

      // Process employee data
      const organizedPayslips = organizePayslips(payslips || [], employeeDetails || []);

      // Data Rows
      doc.setFontSize(10).setFont('helvetica', 'normal');
      organizedPayslips.forEach((employee) => {
        if (currentY + 20 > pageHeight - margin) {
          doc.addPage();
          currentY = margin;
        }

        const isCash = employee.paymentMethod === 'CASH';
        ['A', 'B', 'C', 'D', 'E', 'F', 'G'].forEach((col) => {
          doc.rect(colPositions[col], currentY, colWidths[col], 20).stroke();
        });
        doc.text((employee.employeeName || '').substring(0, 30), colPositions.A + 5, currentY + 15, { align: 'left', maxWidth: colWidths.A - 10 });
        doc.text(isCash ? 'CASH' : 'EFT', colPositions.B + colWidths.B / 2, currentY + 15, { align: 'center', maxWidth: colWidths.B - 10 });
        doc.text(isCash ? '' : (employee.bankName || 'N/A'), colPositions.C + colWidths.C / 2, currentY + 15, { align: 'center', maxWidth: colWidths.C - 10 });
        doc.text(isCash ? '' : (employee.accountNumber || 'N/A'), colPositions.D + colWidths.D / 2, currentY + 15, { align: 'center', maxWidth: colWidths.D - 10 });
        doc.text(isCash ? '' : (employee.accountType || 'Savings'), colPositions.E + colWidths.E / 2, currentY + 15, { align: 'center', maxWidth: colWidths.E - 10 });
        doc.text(`$${employee.netAmount.toFixed(2)}`, colPositions.F + colWidths.F - 5, currentY + 15, { align: 'right', maxWidth: colWidths.F - 10 });
        doc.text(`$${employee.roundedAmount.toFixed(2)}`, colPositions.G + colWidths.G - 5, currentY + 15, { align: 'right', maxWidth: colWidths.G - 10 });
        currentY += 20;
      });

      // TOTAL Row
      if (currentY + 20 > pageHeight - margin) {
        doc.addPage();
        currentY = margin;
      }
      doc.setFontSize(12).setFont('helvetica', 'bold');
      doc.setFillColor(240, 240, 240);
      ['A', 'B', 'C', 'D', 'E', 'F', 'G'].forEach((col) => {
        doc.rect(colPositions[col], currentY, colWidths[col], 20).stroke();
      });
      doc.rect(colPositions.A, currentY, colWidths.A + colWidths.B + colWidths.C + colWidths.D + colWidths.E, 20, 'F');
      doc.text('GRAND TOTAL', colPositions.A + colWidths.A / 2, currentY + 15, { align: 'center', maxWidth: colWidths.A + colWidths.B + colWidths.C + colWidths.D + colWidths.E - 10 });
      const totalNetAmount = organizedPayslips.reduce((sum, emp) => sum + emp.netAmount, 0);
      const totalRoundedAmount = organizedPayslips.reduce((sum, emp) => sum + emp.roundedAmount, 0);
      doc.text(`$${totalNetAmount.toFixed(2)}`, colPositions.F + colWidths.F - 5, currentY + 15, { align: 'right', maxWidth: colWidths.F - 10 });
      doc.text(`$${totalRoundedAmount.toFixed(2)}`, colPositions.G + colWidths.G - 5, currentY + 15, { align: 'right', maxWidth: colWidths.G - 10 });
      currentY += 20;

      // Draw vertical lines for table
      ['A', 'B', 'C', 'D', 'E', 'F', 'G'].forEach((col) => {
        doc.line(colPositions[col], tableStartY, colPositions[col], currentY);
      });
      doc.line(colPositions.G + colWidths.G, tableStartY, colPositions.G + colWidths.G, currentY);

      // Generate PDF buffer
      const pdfBuffer = Buffer.from(doc.output('arraybuffer'));
      console.log('PDF generation completed successfully, buffer size:', pdfBuffer.byteLength);
      resolve(pdfBuffer);
    } catch (error) {
      console.error('Main PDF generation error:', error);
      reject(error);
    }
  });
}

// Helper Function
function organizePayslips(payslips, employeeDetails) {
  const employeePaymentsMap = new Map();

  payslips.forEach((payslip) => {
    const employee =
      employeeDetails.find((emp) => emp.employeeId === payslip.employeeId) ||
      {};

    console.log(employee);
    const employeeId = payslip.employeeId;
    const paymentMethod = employee.paymentMethod || "CASH";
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
  employeePayments.sort((a, b) => {
    if (a.paymentMethod === "CASH" && b.paymentMethod !== "CASH") return -1;
    if (a.paymentMethod !== "CASH" && b.paymentMethod === "CASH") return 1;
    return 0;
  });

  return employeePayments;
}