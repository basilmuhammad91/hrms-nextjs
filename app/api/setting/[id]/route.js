import { NextResponse } from "next/server";
import connectDB from "@/utils/dbConnect";
import Setting from "@/models/setting.models";

// Default settings for new employer
const defaultSettings = {
  company: {
    name: "DUMOPAY", // Optional, to be added later
    address: "2nd Floor, Dumo Town, Dumo Street", // Optional
    npfNumber: "ABC000", // Optional
    phone: "+(685) 000000", // Optional
    logo: "", // Optional
    email: "test@gmail.com"
  },
  payroll: {
    baseHoursPerWeek: 40,
    overtimeMultiplier: 1.5,
    weeklyPayMultipliers: {
      weekly: 1,
      fortnightly: 2,
      monthly: 4.33,
    },
    maxRegularHoursPerDay: 8,
    workingDaysPerWeek: 5,
    paymentDueDays: 7,
  },
  tax: {
    acc: {
      employee: 1,
      employer: 1,
    },
    npf: {
      employee: 10,
      employer: 10,
    },
    paye: {
      weekly: [
        { min: 0, max: 288, rate: 0, subtract: 0 },
        { min: 288.01, max: 481, rate: 20, subtract: 57.6 },
        { min: 481.01, max: 999999999999999999, rate: 27, subtract: 91.27 },
      ],
      fortnightly: [
        { min: 0, max: 576, rate: 0, subtract: 0 },
        { min: 576.01, max: 962, rate: 20, subtract: 115.2 },
        { min: 962.01, max: 999999999999999999, rate: 27, subtract: 182.54 },
      ],
      monthly: [
        { min: 0, max: 1250, rate: 0, subtract: 0 },
        { min: 1250.01, max: 2083, rate: 20, subtract: 250 },
        { min: 2083.01, max: 999999999999999999, rate: 27, subtract: 395.81 },
      ],
    },
  },
  email: {
    enabled: false, // Disabled by default until configured
    companyName: "", // Optional
    companyEmail: "", // Optional
    companyLogo: "", // Optional
    smtpHost: "smtp.gmail.com",
    smtpPort: "587",
    smtpSecure: false,
    appPassword: "", // Optional, to be added later
    template: `Dear {employeeName},\n\nYour payslip for {period} is attached.\n\nGross: {grossPay}\nDeductions: {totalDeductions}\nNet: {netPay}\n\nHR Department`,
  },
  holidays: {
    list: [
      {
        date: new Date(new Date().getFullYear(), 11, 25).toISOString(), // Christmas Day
        name: "Christmas Day",
        type: "public",
      },
      {
        date: new Date(new Date().getFullYear(), 0, 1).toISOString(), // New Year's Day
        name: "New Year's Day",
        type: "public",
      },
      {
        date: new Date(new Date().getFullYear(), 10, 11).toISOString(), // Example company-specific holiday
        name: "Company Anniversary",
        type: "special",
      },
    ],
  },
};

// GET Single Setting by Employer ID
export async function GET(req, { params }) {
  const { id: employerId } = params;
  console.log(employerId)

  try {
    await connectDB();

    let setting = await Setting.findOne({ employerId:employerId })
      .select("-email.appPassword")
      .lean();

    // If setting not found, create with defaults
    if (!setting) {
      const newSetting = new Setting({
        employerId:employerId,
        ...defaultSettings,
      });

      console.log(newSetting)

      const savedSetting = await newSetting.save();
      console.log("OKAY")

      // Remove sensitive field before returning
      const { email: { appPassword, ...emailRest }, ...rest } = savedSetting.toObject();

      return NextResponse.json({
        success: true,
        message: "Default settings created",
        data: {
          ...rest,
          email: emailRest,
        },
      }, {
        status: 201,
      });
    }

    return NextResponse.json({
      success: true,
      message: "Settings fetched successfully",
      data: setting,
    });
  } catch (error) {
    console.error("GET Settings Error:", error);
    return NextResponse.json(
      { success: false, message: "Server error", error: error.message },
      { status: 500 }
    );
  }
}

// Create or Update Settings
export async function PUT(req, { params }) {
  const { id: employerId } = params;

  try {
    await connectDB();
    const body = await req.json();

    // Basic validation
    if (!employerId) {
      return NextResponse.json(
        { success: false, message: "Employer ID is required" },
        { status: 400 }
      );
    }

    // Merge default settings with provided body for new settings
    const settingsData = {
      employerId,
      company: {
        ...defaultSettings.company,
        ...(body.company || {}),
        ...(body.npfNumber || {}),
      },
      payroll: {
        ...defaultSettings.payroll,
        ...(body.payroll || {}),
        weeklyPayMultipliers: {
          ...defaultSettings.payroll.weeklyPayMultipliers,
          ...(body.payroll?.weeklyPayMultipliers || {}),
        },
      },
      tax: {
        ...defaultSettings.tax,
        ...(body.tax || {}),
        acc: {
          ...defaultSettings.tax.acc,
          ...(body.tax?.acc || {}),
        },
        npf: {
          ...defaultSettings.tax.npf,
          ...(body.tax?.npf || {}),
        },
        paye: {
          ...defaultSettings.tax.paye,
          ...(body.tax?.paye || {}),
          weekly: body.tax?.paye?.weekly || defaultSettings.tax.paye.weekly,
          fortnightly:
            body.tax?.paye?.fortnightly || defaultSettings.tax.paye.fortnightly,
          monthly: body.tax?.paye?.monthly || defaultSettings.tax.paye.monthly,
        },
      },
      email: {
        ...defaultSettings.email,
        ...(body.email || {}),
      },
      holidays: {
        list: body.holidays?.list || defaultSettings.holidays.list,
      },
    };

    // Use findOneAndUpdate with upsert to create or update
    const updatedSettings = await Setting.findOneAndUpdate(
      { employerId },
      { $set: settingsData },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    ).select("-email.appPassword");

    const isNew = !updatedSettings.createdAt || updatedSettings.createdAt === updatedSettings.updatedAt;

    return NextResponse.json({
      success: true,
      message: isNew ? "New settings created with defaults" : "Settings updated successfully",
      data: updatedSettings,
    }, {
      status: isNew ? 201 : 200,
    });
  } catch (error) {
    console.error("PUT Settings Error:", error);

    // Handle validation errors
    if (error.name === "ValidationError") {
      return NextResponse.json(
        { success: false, message: "Validation Error", errors: error.errors },
        { status: 400 }
      );
    }

    if (error.name === "CastError") {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid ID format",
          error: "Invalid employer ID format",
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, message: "Server error", error: error.message },
      { status: 500 }
    );
  }
}