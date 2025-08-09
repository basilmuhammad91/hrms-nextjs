export async function createP4Template(
  workbook,
  { month, year, payslips, periodType,EmployerDetails }
) {
  try {
    console.log("Starting P4 template creation...");

    // Validate input parameters
    if (!workbook) {
      throw new Error("ERROR: Workbook parameter is required");
    }
    if (!month || !year) {
      throw new Error("ERROR: Month and year parameters are required");
    }
    if (!payslips || !Array.isArray(payslips)) {
      throw new Error("ERROR: Payslips must be provided as an array");
    }
    if (!periodType) {
      throw new Error("ERROR: Period type parameter is required");
    }

    console.log(
      `Creating P4 template for ${month}-${year} with ${payslips.length} payslips`
    );

    let worksheet;
    try {
      worksheet = workbook.addWorksheet("P4 Tax Form", {
        properties: { tabColor: { argb: "FFFFFF" } },
      });
      console.log("✓ Worksheet created successfully");
    } catch (error) {
      throw new Error(`ERROR: Failed to create worksheet - ${error.message}`);
    }

    // Set column widths
    try {
      worksheet.columns = [
        { width: 20 }, // A - Name
        { width: 12 }, // B - NPF Number
        { width: 15 }, // C - Pay Period
        { width: 10 }, // D - Pay 1
        { width: 10 }, // E - Pay 2
        { width: 10 }, // F - Pay 3
        { width: 14 }, // G - Total
        { width: 10 }, // H - Tax 1
        { width: 10 }, // I - Tax 2
        { width: 10 }, // J - Tax 3
        { width: 12 }, // K - Total Tax
        { width: 10 }, // L - NPF (9%)
        { width: 10 }, // M - ACC (1%)
      ];

      worksheet.eachRow({ includeEmpty: true }, (row) => {
        row.height = 20;
      });

      worksheet.getRow(10).height = 30;

      worksheet.eachRow({ includeEmpty: true }, (row) => {
        row.eachCell({ includeEmpty: true }, (cell) => {
          cell.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: { argb: "FFFFFFFF" }, // white
          };
        });
      });

      console.log("✓ Column widths set successfully");
    } catch (error) {
      throw new Error(`ERROR: Failed to set column widths - ${error.message}`);
    }

    // Add logo with error handling
    try {
      const logoId = workbook.addImage({
        filename: "public/uploads/images/samoa_logo.png",
        extension: "png",
      });

      worksheet.mergeCells("A1:K7");
      worksheet.getCell("A1").border = {
        right: { style: "medium" },
        top: { style: "medium" },
        left: { style: "medium" },
      };
      worksheet.addImage(logoId, {
        tl: { col: 3, row: 0 },
        ext: { width: 260, height: 125 },
        position: {
          type: "oneCellAnchor",
          from: {
            col: 5,
            row: 1,
            colOff: 0,
            rowOff: 0,
          },
        },
      });
      console.log("✓ Logo added successfully");
    } catch (error) {
      console.warn(`WARNING: Logo loading failed - ${error.message}`);
      // Continue without logo instead of failing completely
    }

    // Add "P4" text in top right corner
    try {
      worksheet.getCell("K1").value = "P4";
      worksheet.getCell("K1").font = {
        bold: true,
        size: 24,
        name: "Arial",
        family: 2,
      };
      worksheet.getCell("K1").fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "ffffff" },
      };
      worksheet.getCell("K1").alignment = {
        horizontal: "right",
        vertical: "top",
      };
      console.log("✓ P4 header text added successfully");
    } catch (error) {
      throw new Error(`ERROR: Failed to add P4 header text - ${error.message}`);
    }

    // Title section
    try {
      worksheet.mergeCells("A8:K8");
      const titleCell = worksheet.getCell("A8");
      worksheet.getCell("A8").border = {
        right: { style: "medium" },
        left: { style: "medium" },
      };
      titleCell.value =
        "SALARY & WAGE TAX AND SOURCE DEDUCTION PAYMENT RECORDS";
      titleCell.font = { bold: true, size: 16, name: "Arial", family: 2 };
      titleCell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "ffffff" },
      };
      titleCell.alignment = { horizontal: "center" };

      worksheet.mergeCells("A9:K9");
      worksheet.getCell("A9").border = {
        right: { style: "medium" },
        left: { style: "medium" },
      };
      const subtitleCell = worksheet.getCell("A9");
      subtitleCell.value = "Tax Administration Act 2012";
      subtitleCell.font = { size: 11, name: "Arial", family: 2, bold: true };
      subtitleCell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "ffffff" },
      };
      subtitleCell.alignment = { horizontal: "center" };
      console.log("✓ Title section added successfully");
    } catch (error) {
      throw new Error(`ERROR: Failed to add title section - ${error.message}`);
    }

    // Instructions row
    try {
      worksheet.mergeCells("A10:K10");
      worksheet.getCell("A10").border = {
        right: { style: "medium" },
        left: { style: "medium" },
      };
      const instructionsCell = worksheet.getCell("A10");
      instructionsCell.value =
        "FILL IN THIS FORM MONTHLY AND SUBMIT TOGETHER WITH PAYMENT TO THE INLAND REVENUE SERVICES WITHIN 15 DAYS FROM THE END OF EACH MONTH";
      instructionsCell.font = { size: 8, bold: true, name: "Arial", family: 2 };
      instructionsCell.border = {
        top: { style: "medium" },
        bottom: { style: "medium" },
        right: { style: "medium" },
        left: { style: "medium" },
      };
      instructionsCell.alignment = { horizontal: "center" };
      console.log("✓ Instructions added successfully");
    } catch (error) {
      throw new Error(`ERROR: Failed to add instructions - ${error.message}`);
    }

    // Company details section
    try {
      worksheet.mergeCells("A11:B11");
      const payerCell = worksheet.getCell("A11");
      payerCell.value = "PAYER / EMPLOYER:";
      payerCell.alignment = { horizontal: "center" };
      payerCell.font = { bold: true, size: 9, family: 2, name: "Arial" };
      payerCell.border = {
        left: { style: "medium" }
      }

      worksheet.getCell("C11").value = "NAME:";
      worksheet.getCell("C11").alignment = { horizontal: "center" };
      worksheet.getCell("C11").font = {
        size: 9,
        family: 2,
        name: "Arial",
        bold: true,
      };
      worksheet.getCell("C11").border = {
        top: { style: "thin" },
        left: { style: "thin" },
        bottom: { style: "thin" },
        right: { style: "thin" },
      };

      worksheet.mergeCells("D11:G11");
      worksheet.getCell("D11").value = EmployerDetails.businessName; //dynamic
      worksheet.getCell("D11").border = { left: { style: "medium" } };
      worksheet.getCell("D11").fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "CCFFCC" },
      };
      worksheet.getCell("D11").font = {
        size: 11,
        family: 2,
        name: "Arial",
        bold: true,
      };

      worksheet.mergeCells("H11:K11");
      worksheet.getCell("H11").value = `PAYMENT FOR THE MONTH OF`;
      worksheet.getCell("H11").font = {
        bold: true,
        size: 10,
        family: 2,
        name: "Arial",
      };
      worksheet.getCell("H11").border = {
        right: { style: "medium" },
        left: { style: "medium" },
      };
      worksheet.getCell("H11").alignment = { horizontal: "center" };
      console.log("✓ Company details row 1 added successfully");
    } catch (error) {
      throw new Error(
        `ERROR: Failed to add company details row 1 - ${error.message}`
      );
    }

    try {
      worksheet.mergeCells("A12:B12");
      const taxIdCell = worksheet.getCell("A12");
      taxIdCell.value = "TAX IDENTIFICATION NUMBER ↓";
      taxIdCell.alignment = { horizontal: "center" };
      taxIdCell.font = { bold: true, size: 9 };
      taxIdCell.border = {
        top: { style: "thin" },
        left: { style: "medium" },
        bottom: { style: "medium" },
        right: { style: "thin" },
      };

      worksheet.getCell("C12").value = "ADDRESS:";
      worksheet.getCell("C12").alignment = { horizontal: "center" };
      worksheet.getCell("C12").font = {
        size: 9,
        family: 2,
        name: "Arial",
        bold: true,
      };
      worksheet.getCell("C12").border = {
        top: { style: "thin" },
        left: { style: "thin" },
        bottom: { style: "medium" },
        right: { style: "thin" },
      };

      worksheet.mergeCells("D12:G12");
      worksheet.getCell("D12").value = EmployerDetails.address; //dynamic
      worksheet.getCell("D12").fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "CCFFCC" },
      };
      worksheet.getCell("D12").font = {
        size: 11,
        family: 2,
        name: "Arial",
        bold: true,
      };
      worksheet.getCell("D12").border = {
        left: { style: "medium" },
        bottom: { style: "medium" },
        top: { style: "thin" },
      };

      worksheet.mergeCells("H12:K12");
      worksheet.getCell("H12").value = `${getMonthName(month)}-${year}`; //DYNAMIC
      worksheet.getCell("H12").font = {
        bold: true,
        size: 10,
        family: 2,
        name: "Arial",
      };
      worksheet.getCell("H12").fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "CCFFCC" },
      };

      worksheet.getCell("H12").border = {
        right: { style: "medium" },
        top: { style: "medium" },
        left: { style: "medium" },
        bottom: { style: "medium" },
      };
      worksheet.getCell("H12").alignment = { horizontal: "center" };

      console.log("✓ Company details row 2 added successfully");
    } catch (error) {
      throw new Error(
        `ERROR: Failed to add company details row 2 - ${error.message}`
      );
    }

    // Third row for company details
    try {
      worksheet.mergeCells("A13:B13");
      worksheet.getCell("A13").value = "118920"; //dynamic
      worksheet.getCell("A13").font = {
        size: 13,
        family: 2,
        name: "Arial",
        bold: true,
        color: { argb: "000000" },
      };
      worksheet.getCell("A13").alignment = { horizontal: "center" };
      worksheet.getCell("A13").border = {
        top: { style: "medium" },
        bottom: { style: "medium" },
        right: { style: "medium" },
        left: { style: "medium" },
      };
      worksheet.getCell("A13").fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "CCFFCC" },
      };

      worksheet.mergeCells("D13:G13");

      worksheet.getCell("D13").value =
        "SALARY & WAGES/SOURCE DEDUCTION PAYMENT";
      worksheet.getCell("D13").font = {
        bold: true,
        size: 9,
        family: 2,
        name: "Arial",
      };
      worksheet.getCell("H13").alignment = { horizontal: "center" };
      worksheet.getCell("D13").alignment = { horizontal: "center" };
      worksheet.getCell("D13").border = {
        left: { style: "medium" },
        right: { style: "medium" },
        bottom: { style: "thin" },
      };

      worksheet.mergeCells("H13:K13");

      worksheet.getCell("H13").value = "TAX DEDUCTIONS";
      worksheet.getCell("H13").font = {
        bold: true,
        size: 9,
        family: 2,
        name: "Arial",
      };
      worksheet.getCell("H13").alignment = { horizontal: "center" };
      worksheet.getCell("H13").border = {
        right: { style: "medium" },
        bottom: { style: "thin" },
      };
      console.log("✓ Company details row 3 added successfully");
    } catch (error) {
      throw new Error(
        `ERROR: Failed to add company details row 3 - ${error.message}`
      );
    }

    // Table headers with proper styling
    try {
      worksheet.mergeCells("A14:A15");

      worksheet.getCell("A14").value = "NAME OF EMPLOYEES ↓";
      worksheet.getCell("A14").font = {
        bold: true,
        size: 9,
        family: 2,
        name: "Arial",
      };
      worksheet.getCell("A14").alignment = {
        vertical: "middle",
        horizontal: "center",
      };
      worksheet.getCell("A14").border = {
        left: { style: "medium" },
        right: { style: "medium" },
        bottom: { style: "medium" },
      };

      worksheet.getCell("A14").height = 30;

      worksheet.mergeCells("B14:B15");

      worksheet.getCell("B14").value = "NPF Number";
      worksheet.getCell("B14").font = {
        bold: true,
        size: 9,
        family: 2,
        name: "Arial",
      };
      worksheet.getCell("B14").alignment = {
        vertical: "middle",
        horizontal: "center",
      };
      worksheet.getCell("B14").border = {
        left: { style: "medium" },
        right: { style: "medium" },
        bottom: { style: "medium" },
      };

      worksheet.mergeCells("C14:C15");
      worksheet.getCell("C13").fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFFFFF" },
      };

      worksheet.getCell("C14").value = "PAY PERIOD";
      worksheet.getCell("C14").font = {
        bold: true,
        size: 9,
        family: 2,
        name: "Arial",
      };
      worksheet.getCell("C14").alignment = {
        vertical: "middle",
        horizontal: "center",
      };
      worksheet.getCell("C14").border = {
        left: { style: "medium" },
        right: { style: "medium" },
        bottom: { style: "medium" },
      };
      worksheet.mergeCells("D14:G14");

      worksheet.getCell("D14").value = "PAY PERIODS OF THE MONTH";
      worksheet.getCell("D14").font = {
        bold: true,
        size: 9,
        family: 2,
        name: "Arial",
      };
      worksheet.getCell("D14").alignment = { horizontal: "center" };
      worksheet.getCell("D14").border = {
        left: { style: "medium" },
        right: { style: "medium" },
        bottom: { style: "medium" },
      };

      worksheet.mergeCells("H14:K14");

      worksheet.getCell("H14").value = "PAY PERIODS OF THE MONTH";
      worksheet.getCell("H14").font = {
        bold: true,
        size: 9,
        family: 2,
        name: "Arial",
      };
      worksheet.getCell("H14").alignment = { horizontal: "center" };
      worksheet.getCell("H14").border = {
        left: { style: "medium" },
        right: { style: "medium" },
        bottom: { style: "medium" },
      };

      //HEADERS

      worksheet.getCell("D15").value = "1";
      worksheet.getCell("D15").font = {
        bold: true,
        size: 9,
        family: 2,
        name: "Arial",
      };
      worksheet.getCell("D15").alignment = { horizontal: "center" };
      worksheet.getCell("D15").border = {
        left: { style: "medium" },
        right: { style: "medium" },
        bottom: { style: "medium" },
      };

      worksheet.getCell("E15").value = "2";
      worksheet.getCell("E15").font = {
        bold: true,
        size: 9,
        family: 2,
        name: "Arial",
      };
      worksheet.getCell("E15").alignment = { horizontal: "center" };
      worksheet.getCell("E15").border = {
        left: { style: "medium" },
        right: { style: "medium" },
        bottom: { style: "medium" },
      };

      worksheet.getCell("F15").value = "3";
      worksheet.getCell("F15").font = {
        bold: true,
        size: 9,
        family: 2,
        name: "Arial",
      };
      worksheet.getCell("F15").alignment = { horizontal: "center" };
      worksheet.getCell("F15").border = {
        left: { style: "medium" },
        right: { style: "medium" },
        bottom: { style: "medium" },
      };

      worksheet.getCell("G15").value = "TOTAL";
      worksheet.getCell("G15").font = {
        bold: true,
        size: 9,
        family: 2,
        name: "Arial",
      };
      worksheet.getCell("G15").alignment = { horizontal: "center" };
      worksheet.getCell("G15").border = {
        left: { style: "medium" },
        right: { style: "medium" },
        bottom: { style: "medium" },
      };

      worksheet.getCell("H15").value = "1";
      worksheet.getCell("H15").font = {
        bold: true,
        size: 9,
        family: 2,
        name: "Arial",
      };
      worksheet.getCell("H15").alignment = { horizontal: "center" };
      worksheet.getCell("H15").border = {
        left: { style: "medium" },
        right: { style: "medium" },
        bottom: { style: "medium" },
      };

      worksheet.getCell("I15").value = "2";
      worksheet.getCell("I15").font = {
        bold: true,
        size: 9,
        family: 2,
        name: "Arial",
      };
      worksheet.getCell("I15").alignment = { horizontal: "center" };
      worksheet.getCell("I15").border = {
        left: { style: "medium" },
        right: { style: "medium" },
        bottom: { style: "medium" },
      };

      worksheet.getCell("J15").value = "3";
      worksheet.getCell("J15").font = {
        bold: true,
        size: 9,
        family: 2,
        name: "Arial",
      };
      worksheet.getCell("J15").alignment = { horizontal: "center" };
      worksheet.getCell("J15").border = {
        left: { style: "medium" },
        right: { style: "medium" },
        bottom: { style: "medium" },
      };

      worksheet.getCell("K15").value = "TOTAL TAX";
      worksheet.getCell("K15").font = {
        bold: true,
        size: 9,
        family: 2,
        name: "Arial",
      };
      worksheet.getCell("K15").alignment = { horizontal: "center" };
      worksheet.getCell("K15").border = {
        left: { style: "medium" },
        right: { style: "medium" },
        bottom: { style: "medium" },
      };

      worksheet.getCell("L15").value = "NPF (10%)"; //DYNAMIC
      worksheet.getCell("L15").font = {
        bold: true,
        size: 8,
        family: 2,
        name: "Arial",
      };
      worksheet.getCell("L15").alignment = { horizontal: "center" };
      worksheet.getCell("L15").border = {
        top: { style: "medium" },
        left: { style: "medium" },
        right: { style: "medium" },
        bottom: { style: "medium" },
      };

      worksheet.getCell("M15").value = "ACC (1%)"; // DYNAMIC
      worksheet.getCell("M15").font = {
        bold: true,
        size: 8,
        family: 2,
        name: "Arial",
      };
      worksheet.getCell("M15").alignment = { horizontal: "center" };
      worksheet.getCell("M15").border = {
        top: { style: "medium" },
        left: { style: "medium" },
        right: { style: "medium" },
        bottom: { style: "medium" },
      };

      console.log("✓ Header row added and styled successfully");
    } catch (error) {
      throw new Error(`ERROR: Failed to add table headers - ${error.message}`);
    }

    // Data rows
    let totalGrossPay = 0;
    let totalTax = 0;
    let totalNPF = 0;
    let totalACC = 0;
    let rowNumber = 16;
    let totalPerPayPeriod = 0;
    let totalPerTaxPeriod = 0;
    let totalPerPayPeriod2 = 0;
    let totalPerPayPeriod3 = 0;
    let totalPerTaxPeriod2 = 0;
    let totalPerTaxPeriod3 = 0;

    try {
      console.log(`Processing ${payslips.length} payslips...`);

      payslips.forEach((payslip, index) => {
        console.log(payslip);
        try {
          // Validate payslip structure
          if (!payslip.employeeName) {
            throw new Error(`Payslip ${index + 1}: Missing employeeName`);
          }
          if (!payslip.employeeId) {
            throw new Error(`Payslip ${index + 1}: Missing employeeId`);
          }
          if (!payslip.payrollBreakdown) {
            throw new Error(`Payslip ${index + 1}: Missing payrollBreakdown`);
          }

          console.log(
            `Processing payslip ${index + 1} for ${payslip.employeeName} ${payslip.payrollBreakdown.grossPay}`
          );
          const grossPay = payslip.payrollBreakdown.grossPay || 0;
          console.log("YES YES");
          const paye = payslip.payrollBreakdown.deductions.paye || 0;
          console.log(paye);
          const npf = grossPay * 0.1; // 10% NPF
          const acc = grossPay * 0.01; // 1% ACC

          // Calculate period values based on periodType
          const periodsInMonth =
            periodType === "weekly" ? 4 : periodType === "fortnightly" ? 2 : 2;
          const payPerPeriod = grossPay / periodsInMonth;
          const taxPerPeriod = paye / periodsInMonth;

          const row = worksheet.addRow([
            payslip.employeeName,
            payslip.npfNumber || payslip.employeeId,
            "Fortnightly",
            payPerPeriod,
            periodsInMonth >= 2 ? payPerPeriod : "",
            periodsInMonth >= 3 ? payPerPeriod : "",
            grossPay,
            taxPerPeriod,
            periodsInMonth >= 2 ? taxPerPeriod : "",
            periodsInMonth >= 3 ? taxPerPeriod : "",
            paye,
            npf,
            acc,
          ]);

          // Apply data row formatting
          row.eachCell((cell, colNumber) => {
            if (
              ![1, 2, 3].includes(colNumber) &&
              (!cell.value || cell.value === 0)
            ) {
              cell.value = "-";
            }
            cell.alignment = { horizontal: "right", vertical: "middle" };

            if (typeof cell.value === "number" && cell.value !== 0) {
              cell.numFmt = "#,##0.00";
              cell.alignment = { horizontal: "right", vertical: "middle" };
            } else if (colNumber === 1) {
              // Employee name
              cell.alignment = { horizontal: "left", vertical: "middle" };
              cell.border = {
                top: { style: "thin" },
                left: { style: "medium" },
                bottom: { style: "thin" },
                right: { style: "thin" },
              };
            } else if (colNumber === 2 || colNumber === 3) {
              cell.alignment = { horizontal: "center", vertical: "middle" };
            }

            cell.font = { size: 9 };
            cell.border = {
              top: { style: "thin" },
              left: { style: "thin" },
              bottom: { style: "thin" },
              right: { style: "thin" },
            };

            // Determine right border style for grossPay (7) and paye (11)
            const isRightBorder =
              colNumber === 1 ||
              colNumber === 2 ||
              colNumber === 3 ||
              colNumber === 7 ||
              colNumber === 11;

            cell.border = {
              top: { style: "thin" },
              left: { style: "thin" },
              bottom: { style: "thin" },
              right: isRightBorder ? { style: "medium" } : { style: "thin" }, // thicker border for visual separation
            };

            // Apply fill only to columns 1 to 7 (inclusive)
            if (colNumber >= 1 && colNumber <= 7) {
              cell.fill = {
                type: "pattern",
                pattern: "solid",
                fgColor: { argb: "CCFFCC" }, // Light green or change to 'FFFFFFFF' for white
              };
            } else {
              // Ensure no fill for other columns
              cell.fill = null;
            }
          });

          totalGrossPay += grossPay;
          totalPerPayPeriod += payPerPeriod;
          totalPerPayPeriod2 += periodsInMonth >= 2 ? payPerPeriod : 0;
          totalPerPayPeriod3 += periodsInMonth >= 3 ? payPerPeriod : 0;

          totalPerTaxPeriod += taxPerPeriod;
          totalPerTaxPeriod2 += periodsInMonth >= 2 ? taxPerPeriod : 0;
          totalPerTaxPeriod3 += periodsInMonth >= 3 ? taxPerPeriod : 0;
          // Accumulate totals
          totalTax += paye;
          totalNPF += npf;
          totalACC += acc;
          rowNumber++;

          console.log(
            `✓ Processed payslip ${index + 1}/${payslips.length} for ${
              payslip.employeeName
            }`
          );
        } catch (error) {
          throw new Error(
            `ERROR: Failed to process payslip ${index + 1} (${
              payslip.employeeName || "Unknown"
            }) - ${error.message}`
          );
        }
      });

      console.log("✓ All payslips processed successfully");
    } catch (error) {
      throw new Error(
        `ERROR: Failed during payslip processing - ${error.message}`
      );
    }

    // Add empty rows for additional entries
    try {
      for (let i = 0; i < 3; i++) {
        const emptyRow = worksheet.addRow([
          "",
          "",
          "",
          "",
          "",
          "",
          "",
          "",
          "",
          "",
          "",
          "",
          "",
        ]);
        emptyRow.eachCell((cell, colNumber) => {
          if (![1, 2, 3].includes(colNumber)) {
            cell.value = "-";
          }
          cell.alignment = { horizontal: "right", vertical: "middle" };

          // Determine right border style for grossPay (7) and paye (11)
          const isRightBorder =
            colNumber === 1 ||
            colNumber === 2 ||
            colNumber === 3 ||
            colNumber === 7 ||
            colNumber === 11;

          cell.border = {
            top: { style: "thin" },
            left: { style: "thin" },
            bottom: { style: "thin" },
            right: isRightBorder ? { style: "medium" } : { style: "thin" }, // thicker border for visual separation
          };

          if (colNumber >= 1 && colNumber <= 7) {
            cell.fill = {
              type: "pattern",
              pattern: "solid",
              fgColor: { argb: "CCFFCC" }, // Light green or change to 'FFFFFFFF' for white
            };
          } else {
            // Ensure no fill for other columns
            cell.fill = null;
          }
        });
        rowNumber++;
      }
      console.log("✓ Empty rows added successfully");
    } catch (error) {
      throw new Error(`ERROR: Failed to add empty rows - ${error.message}`);
    }

    // Add totals row
    try {
      const totalsRow = worksheet.addRow([
        " ",
        " ",
        " ",
        totalPerPayPeriod,
        totalPerPayPeriod2,
        totalPerPayPeriod3,
        totalGrossPay,
        totalPerTaxPeriod,
        totalPerTaxPeriod2,
        totalPerTaxPeriod3,
        totalTax,
        totalNPF,
        totalACC,
      ]);

      totalsRow.eachCell((cell, colNumber) => {
        if (colNumber === 1 || colNumber === 2) {
          cell.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: { argb: "FFFFFF" },
          };
          cell.border = {
            top: { style: "medium" },
            left: colNumber === 1 ? { style: "medium" } : { style: "thin" },
          };
          return;
        }

        if (colNumber === 3 || colNumber === 13) {
          cell.border = {
            top: { style: "medium" },
            left: { style: "medium" },
            bottom: { style: "medium" },
            right: { style: "medium" }, 
          };
          return;
        }
        if (typeof cell.value === "number") {
          cell.numFmt = "#,##0.00";
          cell.font = {  size: 9 };
          cell.alignment = { horizontal: "right", vertical: "middle" };
          cell.border = {
            top: { style: "medium" },
            left: { style: "thin" },
            bottom: { style: "medium" },
            right: { style: "thin" },
          };
        } else {
          cell.border = {
            top: { style: "medium" },
            left: { style: "thin" },
            bottom: { style: "medium" },
            right: { style: "thin" },
          };
        }
      });
      console.log("✓ Totals row added successfully");
    } catch (error) {
      throw new Error(`ERROR: Failed to add totals row - ${error.message}`);
    }

    // Add summary section
    try {
      const summaryStartRow = rowNumber + 2;

      worksheet.mergeCells(`A${summaryStartRow}:D${summaryStartRow}`);
      const grossPayCell = worksheet.getCell(`A${summaryStartRow}`);
      grossPayCell.value = "TOTAL GROSS PAY FROM";
      grossPayCell.font = { bold: true, size: 10 };
      grossPayCell.border = {
        left: { style: "medium" },
      };

      worksheet.mergeCells(`I${summaryStartRow}:J${summaryStartRow}`);
      const totalTaxCell = worksheet.getCell(`I${summaryStartRow}`);
      totalTaxCell.value = `Total Tax to Pay`;
      totalTaxCell.font = { bold: true, size: 10 };
      totalTaxCell.alignment = { horizontal: "right" };

      worksheet.getCell(`K${summaryStartRow}`).value = `$   ${totalTax.toFixed(
        2
      )}`;
      worksheet.getCell(`K${summaryStartRow}`).numFmt = "#,##0.00";
      worksheet.getCell(`K${summaryStartRow}`).font = {
        bold: true,
        size: 10,
        name: "Arial",
        family: 2,
      };
      worksheet.getCell(`K${summaryStartRow}`).alignment = {
        horizontal: "right",
      };
      worksheet.getCell(`K${summaryStartRow}`).fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "D8D8D8" },
      };

      worksheet.getCell(`A${summaryStartRow + 1}`).value = "PREVIOUS PERIODS";
      worksheet.getCell(`A${summaryStartRow + 1}`).font = {
        size: 9,
        name: "Arial",
        family: 2,
      };
      worksheet.getCell(`A${summaryStartRow + 1}`).border = {
        left: { style: "medium" },
      };
      worksheet.mergeCells(`C${summaryStartRow + 1}:D${summaryStartRow + 1}`);
      worksheet.getCell(`C${summaryStartRow + 1}`).fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "CCFFCC" },
      };
      worksheet.getCell(`C${summaryStartRow + 1}`).border = {
        bottom: { style: "thin" },
      };
      worksheet.getCell(`A${summaryStartRow + 2}`).value = "THIS MONTH";
      worksheet.getCell(`A${summaryStartRow + 2}`).font = {
        size: 9,
        name: "Arial",
        family: 2,
      };
      worksheet.getCell(`A${summaryStartRow + 2}`).border = {
        left: { style: "medium" },
      };
      worksheet.mergeCells(`C${summaryStartRow + 2}:D${summaryStartRow + 2}`);
      worksheet.getCell(
        `C${summaryStartRow + 2}`
      ).value = `$  ${totalGrossPay.toFixed(2)}`;
      worksheet.getCell(`C${summaryStartRow + 2}`).numFmt = "#,##0.00";
      worksheet.getCell(`C${summaryStartRow + 2}`).border = {
        bottom: { style: "thin" },
      };
      worksheet.getCell(`K${summaryStartRow - 1}`).border = {
        right: { style: "medium" },
      };
      worksheet.getCell(`K${summaryStartRow}`).border = {
        right: { style: "medium" },
      };
      worksheet.getCell(`K${summaryStartRow + 1}`).border = {
        right: { style: "medium" },
      };
      worksheet.getCell(`K${summaryStartRow + 2}`).border = {
        right: { style: "medium" },
      };
      worksheet.getCell(`K${summaryStartRow + 3}`).border = {
        right: { style: "medium" },
      };
      worksheet.getCell(`K${summaryStartRow + 4}`).border = {
        right: { style: "medium" },
      };
      worksheet.getCell(`K${summaryStartRow + 5}`).border = {
        right: { style: "medium" },
      };
      worksheet.getCell(`K${summaryStartRow + 6}`).border = {
        right: { style: "medium" },
      };
      worksheet.getCell(`K${summaryStartRow + 7}`).border = {
        right: { style: "medium" },
      };
      worksheet.getCell(`K${summaryStartRow + 8}`).border = {
        right: { style: "medium" },
      };
      worksheet.getCell(`K${summaryStartRow + 9}`).border = {
        right: { style: "medium" },
      };
      worksheet.getCell(`K${summaryStartRow + 10}`).border = {
        right: { style: "medium" },
      };
      worksheet.getCell(`K${summaryStartRow + 11}`).border = {
        right: { style: "medium" },
      };
      worksheet.getCell(`K${summaryStartRow + 12}`).border = {
        right: { style: "medium" },
      };

      worksheet.getCell(`A${summaryStartRow - 1}`).border = {
        left: { style: "medium" },
      };
      worksheet.getCell(`A${summaryStartRow}`).border = {
        left: { style: "medium" },
      };
      worksheet.getCell(`A${summaryStartRow + 1}`).border = {
        left: { style: "medium" },
      };
      worksheet.getCell(`A${summaryStartRow + 2}`).border = {
        left: { style: "medium" },
      };
      worksheet.getCell(`A${summaryStartRow + 3}`).border = {
        left: { style: "medium" },
      };
      worksheet.getCell(`A${summaryStartRow + 4}`).border = {
        left: { style: "medium" },
      };
      worksheet.getCell(`A${summaryStartRow + 5}`).border = {
        left: { style: "medium" },
      };
      worksheet.getCell(`A${summaryStartRow + 6}`).border = {
        left: { style: "medium" },
      };
      worksheet.getCell(`A${summaryStartRow + 7}`).border = {
        left: { style: "medium" },
      };
      worksheet.getCell(`A${summaryStartRow + 8}`).border = {
        left: { style: "medium" },
      };
      worksheet.getCell(`A${summaryStartRow + 9}`).border = {
        left: { style: "medium" },
      };
      worksheet.getCell(`A${summaryStartRow + 10}`).border = {
        left: { style: "medium" },
      };
      worksheet.getCell(`A${summaryStartRow + 11}`).border = {
        left: { style: "medium" },
      };
      worksheet.getCell(`A${summaryStartRow + 12}`).border = {
        left: { style: "medium" },
      };

      worksheet.getCell(`A${summaryStartRow + 3}`).value = "TOTAL YEAR TO DATE";
      worksheet.getCell(`A${summaryStartRow + 3}`).font = {
        size: 9,
        name: "Arial",
        family: 2,
      };
      worksheet.getCell(`A${summaryStartRow + 3}`).border = {
        left: { style: "medium" },
      };
      worksheet.mergeCells(`C${summaryStartRow + 3}:D${summaryStartRow + 3}`);
      worksheet.getCell(
        `C${summaryStartRow + 3}`
      ).value = `$  ${totalGrossPay.toFixed(2)}`;
      worksheet.getCell(`C${summaryStartRow + 3}`).border = {
        bottom: { style: "thin" },
      };
      worksheet.getCell(`C${summaryStartRow + 3}`).numFmt = "#,##0.00";

      worksheet.getCell(`A${summaryStartRow + 4}`).value =
        "TAX PAID THIS MONTHS";
      worksheet.getCell(`A${summaryStartRow + 4}`).font = {
        size: 9,
        name: "Arial",
        family: 2,
      };
      worksheet.getCell(`A${summaryStartRow + 4}`).border = {
        left: { style: "medium" },
      };
      worksheet.mergeCells(`C${summaryStartRow + 4}:D${summaryStartRow + 4}`);
      worksheet.getCell(`C${summaryStartRow + 4}`).border = {
        bottom: { style: "thin" },
      };
      worksheet.getCell(
        `C${summaryStartRow + 4}`
      ).value = `$  ${totalTax.toFixed(2)}`;
      worksheet.getCell(`C${summaryStartRow + 4}`).numFmt = "#,##0.00";
      console.log("✓ Summary section added successfully");
    } catch (error) {
      throw new Error(
        `ERROR: Failed to add summary section - ${error.message}`
      );
    }

    // Add declaration section
    try {
      const declarationRow = rowNumber + 8;
      worksheet.mergeCells(`A${declarationRow}:K${declarationRow}`);
      worksheet.getCell(`A${declarationRow}`).value = "DECLARATION:";
      worksheet.getCell(`A${declarationRow}`).border = {
        right: { style: "medium" },
        left: { style: "medium" },
      };
      worksheet.getCell(`A${declarationRow}`).font = {
        bold: true,
        size: 10,
        name: "Arial",
        family: 2,
      };

      worksheet.mergeCells(`A${declarationRow + 1}:J${declarationRow + 2}`);
      worksheet.getCell(`A${declarationRow + 1}`).value =
        "I solemnly declare that the information provided in this form are true and correct; and I understand that any misleading or false information is an offence under the Tax Administration Act 2012";
      worksheet.getCell(`A${declarationRow + 1}`).font = {
        italic: true,
        size: 9,
        name: "Arial",
        family: 2,
      };

      worksheet.getCell(`A${declarationRow + 1}`).alignment = {
        wrapText: true,
      };

      console.log("✓ Declaration section added successfully");
    } catch (error) {
      throw new Error(
        `ERROR: Failed to add declaration section - ${error.message}`
      );
    }

    // Signature section
    try {
      const signatureRow = rowNumber + 12;
      const signatureCell = worksheet.getCell(`A${signatureRow}`);
      signatureCell.value = "SIGNATURE OF EMPLOYER";
      signatureCell.font = { bold: true, size: 10 };
      signatureCell.border = {
        left: { style: "medium" },

      };
      worksheet.mergeCells(`C${signatureRow}:F${signatureRow}`);
      worksheet.getCell(`C${signatureRow}`).fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "CCFFCC" },
      };
      worksheet.getCell(`C${signatureRow}`).border = {
        bottom: { style: "thin" },
      };

      const designationCell = worksheet.getCell(`A${signatureRow + 1}`);

      designationCell.value = "DESIGNATION";
      designationCell.font = { bold: true, size: 10 };
      designationCell.border = {
        left: { style: "medium" },
      };
      worksheet.mergeCells(`C${signatureRow + 1}:F${signatureRow + 1}`);
      worksheet.getCell(`C${signatureRow + 1}`).fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "CCFFCC" },
      };
      worksheet.getCell(`C${signatureRow + 1}`).border = {
        bottom: { style: "thin" },
      };

      console.log("✓ Signature section added successfully");
    } catch (error) {
      throw new Error(
        `ERROR: Failed to add signature section - ${error.message}`
      );
    }

    // Add note about eTax
    try {
      const noteRow = rowNumber + 15;
      worksheet.mergeCells(`A${noteRow}:K${noteRow}`);
      worksheet.getCell(`A${noteRow}`).value =
        "You can now file your PAYE, VAGST and Income Tax Returns Online. Register for Samoa eTax at set.revenue.gov.ws";
      worksheet.getCell(`A${noteRow}`).font = { bold: true, size: 9 };
      worksheet.getCell(`A${noteRow}`).alignment = { horizontal: "center" };
      worksheet.getCell(`A${noteRow}`).border = {
        bottom: { style: "medium" },
        right: { style: "medium" },
        left: { style: "medium" },
      };
      worksheet.getCell(`A${noteRow}`).fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "D8D8D8" },
      };
      console.log("✓ eTax note added successfully");
    } catch (error) {
      throw new Error(`ERROR: Failed to add eTax note - ${error.message}`);
    }

    console.log("✅ P4 template creation completed successfully!");
    console.log(
      `Summary: Processed ${
        payslips.length
      } payslips, Total Tax: $${totalTax.toFixed(
        2
      )}, Total Gross Pay: $${totalGrossPay.toFixed(2)}`
    );

    

    return worksheet;
  } catch (error) {
    console.error("❌ CRITICAL ERROR in createP4Template:", error.message);
    console.error("Error stack:", error.stack);

    // Re-throw the error with additional context
    throw new Error(`P4 Template Creation Failed: ${error.message}`);
  }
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
