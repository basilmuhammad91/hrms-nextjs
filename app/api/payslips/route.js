import Payslip from '@/models/Payroll/payslip.models';
import connectDB from '@/utils/dbConnect';
import { NextResponse } from 'next/server';


export async function GET(req) {
  try {
    await connectDB();
    
    const { searchParams } = new URL(req.url);
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const employeeId = searchParams.get('employeeId');

    const start = new Date(startDate);
    const end = new Date(endDate);

    console.log('Start:', start, 'End:', end, 'Employer ID:', employeeId);
    
    // const query = {
    //   ...(startDate && endDate && {
    //     "payPeriodDetails.startDate": { 
    //       $gte: start, 
    //       $lte: end
    //     }
    //   }),
    //   ...(employeeId && { employeeId })
    // };

    if (!startDate && !endDate && !employeeId) {
      return NextResponse.json({ error: 'No filters provided' }, { status: 400 });
    }

    
    const payslips = await Payslip.find(employeeId ? { employeeId } : {});

    // console.log(query)

    return NextResponse.json(payslips);

  } catch (error) {
    console.error('GET /api/payslips error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch payslips' },
      { status: 500 }
    );
  }
}



// Function to generate Excel file for payslip
// async function generatePayslipPDF(payslip) {
//   const browser = await puppeteer.launch();
//   const page = await browser.newPage();

//   // Create HTML template matching your sample
//   const htmlContent = `
//     <!DOCTYPE html>
//     <html>
//     <head>
//       <style>
//         body { font-family: Arial, sans-serif; margin: 0; padding: 30px; }
//         .company-header { text-align: center; margin-bottom: 20px; }
//         .payslip-title { text-align: center; font-size: 24px; margin: 30px 0; }
//         .details-row { display: flex; justify-content: space-between; margin-bottom: 20px; }
//         table { width: 100%; border-collapse: collapse; margin: 20px 0; }
//         th, td { padding: 8px; border: 1px solid #ddd; text-align: left; }
//         .totals { display: flex; justify-content: space-between; margin: 20px 0; }
//         .net-pay { font-weight: bold; margin: 20px 0; }
//       </style>
//     </head>
//     <body>
//       <div class="company-header">
//         <h2>BRAVOS LIMITED</h2>
//         <p>2nd Floor, Potoi Building, Matafele, Apia, Samoa</p>
//         <p>T: (+685) 609061 | E: team@bravoslimited.com</p>
//       </div>

//       <h1 class="payslip-title">PAYSLIP</h1>

//       <div class="details-row">
//         <div>
//           <p><strong>Employee:</strong> ${payslip.employeeName}</p>
//           <p><strong>Position:</strong> ${payslip.position}</p>
//         </div>
//         <div>
//           <p><strong>Employee ID:</strong> ${payslip.employeeId}</p>
//           <p><strong>Department:</strong> ${payslip.department}</p>
//         </div>
//       </div>

//       <div class="details-row">
//         <p><strong>Period:</strong> ${payslip.payPeriodDetails.startDate.toLocaleDateString()} - ${payslip.payPeriodDetails.endDate.toLocaleDateString()}</p>
//         <p><strong>Pay Day:</strong> ${payslip.payDate}</p>
//       </div>

//       <table>
//         <thead>
//           <tr>
//             <th>Payments</th>
//             <th>Hours</th>
//             <th>Rate</th>
//             <th>Value</th>
//             <th>Deductions</th>
//             <th>Reference</th>
//             <th>Value</th>
//           </tr>
//         </thead>
//         <tbody>
//           <tr>
//             <td>Normal Time</td>
//             <td>${payslip.workDetails.totalWorkHours}</td>
//             <td>${payslip.hourlyRate}</td>
//             <td>${payslip.payrollBreakdown.baseSalary}</td>
//             <td>SNPF</td>
//             <td>${payslip.npfNumber}</td>
//             <td>${payslip.payrollBreakdown.deductions.npf}</td>
//           </tr>
//           <!-- Add other rows -->
//         </tbody>
//       </table>

//       <div class="totals">
//         <div>
//           <p><strong>Total Payments:</strong> ${
//             payslip.payrollBreakdown.baseSalary + 
//             payslip.payrollBreakdown.allowances + 
//             payslip.payrollBreakdown.overtimePay
//           }</p>
//         </div>
//         <div>
//           <p><strong>Total Deductions:</strong> ${payslip.payrollBreakdown.deductions.total}</p>
//         </div>
//       </div>

//       <p class="net-pay">Net Pay: ${payslip.payrollBreakdown.netPayable}</p>
//     </body>
//     </html>
//   `;

//   await page.setContent(htmlContent);
//   const pdfBuffer = await page.pdf({ 
//     format: 'A4',
//     margin: { top: '30px', right: '40px', bottom: '30px', left: '40px' }
//   });

//   await browser.close();
//   return pdfBuffer;
// }
