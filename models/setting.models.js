// models/Settings.js
import mongoose from "mongoose";

const TaxBracketSchema = new mongoose.Schema({
  min: { type: Number, required: true },
  max: { type: Number, required: true },
  rate: { type: Number, required: true },
  subtract: { type: Number, required: true },
});

const PayeSchema = new mongoose.Schema({
  weekly: [TaxBracketSchema],
  fortnightly: [TaxBracketSchema],
  monthly: [TaxBracketSchema],
});

const TaxSchema = new mongoose.Schema({
  acc: {
    employee: { type: Number, required: true, min: 0, max: 100 },
    employer: { type: Number, required: true, min: 0, max: 100 },
  },
  npf: {
    employee: { type: Number, required: true, min: 0, max: 100 },
    employer: { type: Number, required: true, min: 0, max: 100 },
  },
  paye: PayeSchema,
});

const CompanySchema = new mongoose.Schema({
  name: { type: String, required: true },
  address: { type: String, required: true },
  phone: { type: String, default: "(+685) 000000" },
  email: { type: String, default: "test@gmail.com" },
  npfNumber: { type: String, required: true, default: "ABC000" }, // NPF number
  logo: { type: String }, // Store base64 or URL
});

const PayrollSchema = new mongoose.Schema({
  baseHoursPerWeek: { type: Number, min: 0, max: 168, default: 40 },
  overtimeMultiplier: { type: Number, min: 1, default: 1.5 },
  weeklyPayMultipliers: {
    weekly: { type: Number, default: 1 },
    fortnightly: { type: Number, default: 2 },
    monthly: { type: Number, default: 4.33 },
  },
  maxRegularHoursPerDay: { type: Number, min: 0, max: 24, default: 8 },
  workingDaysPerWeek: { type: Number, min: 1, max: 7, default: 5 },
  paymentDueDays: { type: Number, min: 1, default: 7 },
});

const EmailSchema = new mongoose.Schema({
  enabled: { type: Boolean, default: true },
  companyName: { type: String },
  companyEmail: { type: String, match: /.+\@.+\..+/ },
  companyLogo: { type: String },
  smtpHost: { type: String, default: "smtp.gmail.com" },
  smtpPort: { type: String, default: "587" },
  smtpSecure: { type: Boolean, default: false },
  appPassword: { type: String },
  template: {
    type: String,
    default: `Dear {employeeName},\n\nYour payslip for {period} is attached.\n\nGross: {grossPay}\nDeductions: {totalDeductions}\nNet: {netPay}\n\nHR Department`,
  },
});

const HolidaySchema = new mongoose.Schema({
  date: { type: String, required: true }, // ISO string
  name: { type: String, required: true },
  type: { type: String, enum: ["public", "special"], required: true },
});

const SettingsSchema = new mongoose.Schema(
  {
    employerId: { type: String, required: true, unique: true },
    company: CompanySchema,
    payroll: PayrollSchema,
    tax: TaxSchema,
    email: EmailSchema,
    holidays: { list: [HolidaySchema] },
  },
  { timestamps: true }
);

SettingsSchema.pre("save", async function (next) {
  if (this.isModified("email.appPassword") && this.email.appPassword) {
    // Implement encryption here if needed (e.g., using bcrypt or a similar library)
    // this.email.appPassword = await encrypt(this.email.appPassword);
  }
  next();
});

export default mongoose.models.Settings || mongoose.model("Settings", SettingsSchema);