"use client";
import React, { useState, useEffect } from "react";
import Image from "next/image";
import {
  Plus,
  X,
  Settings as SettingsIcon,
  Save,
  Mail,
  AlertCircle,
  Coins,
  Menu,
  Building,
  Banknote,
  Shield,
  Calendar as CalendarIcon,
  Trash2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast, Toaster } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { useSession } from "next-auth/react";
import axios from "@/lib/axiosInstance";

// Constants for tabs based on user role
const getTabs = (userRole) => [
  ...(userRole === "Admin"
    ? [
        { id: "company", label: "Company",},
        { id: "payroll", label: "Payroll", },
        { id: "tax", label: "Tax", },
        { id: "calendar", label: "Calendar", },
        // { id: "email", label: "Email",  },
      ]
    : []),
  { id: "security", label: "Security", },
];

// Animation variants
const sidebarVariants = {
  open: { x: 0 },
  closed: { x: "-100%" },
};

const contentVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const SettingsModal = ({ isOpen, setIsOpen }) => {
  const { data: session } = useSession();
  const employerId = session?.user?.username;
  const userRole = session?.user?.role;

  // State management
  const [activeTab, setActiveTab] = useState("security");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [selectedPayPeriod, setSelectedPayPeriod] = useState("Monthly");
  const [isLoading, setIsLoading] = useState(false);
  const [testLoading, setTestLoading] = useState(false);
  const [showEmailInstructions, setShowEmailInstructions] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [holidayName, setHolidayName] = useState("");
  const [holidayType, setHolidayType] = useState("public");

  // Password change states
  const [credentials, setCredentials] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);

  // Settings state
  const [settings, setSettings] = useState({
    employerId,
    company: { name: "", address: "", phone: "", logo: "",  npfNumber: "", email:""},
    payroll: {
      baseHoursPerWeek: 40,
      overtimeMultiplier: 1.5,
      weeklyPayMultipliers: { weekly: 1, fortnightly: 2, monthly: 4.33 },
      maxRegularHoursPerDay: 8,
      workingDaysPerWeek: 5,
      paymentDueDays: 7,
    },
    tax: {
      acc: { employee: 1, employer: 1 },
      npf: { employee: 10, employer: 10 },
      paye: {
        weekly: [
          { min: 0, max: 288, rate: 0, subtract: 0 },
          { min: 288.01, max: 481, rate: 20, subtract: 57.6 },
          { min: 481.01, max: 10000000000000000000, rate: 27, subtract: 91.27 },
        ],
        fortnightly: [
          { min: 0, max: 576, rate: 0, subtract: 0 },
          { min: 576.01, max: 962, rate: 20, subtract: 115.2 },
          {
            min: 962.01,
            max: 10000000000000000000,
            rate: 27,
            subtract: 182.54,
          },
        ],
        monthly: [
          { min: 0, max: 1250, rate: 0, subtract: 0 },
          { min: 1250.01, max: 2083, rate: 20, subtract: 250 },
          {
            min: 2083.01,
            max: 10000000000000000000,
            rate: 27,
            subtract: 395.81,
          },
        ],
      },
    },
    email: {
      enabled: true,
      companyName: "",
      companyEmail: "",
      companyLogo: "",
      smtpHost: "smtp.gmail.com",
      smtpPort: "587",
      smtpSecure: false,
      appPassword: "",
      template: `Dear {employeeName},\n\nYour payslip for {period} is attached.\n\nGross: {grossPay}\nDeductions: {totalDeductions}\nNet: {netPay}\n\nHR Department`,
    },
    holidays: { list: [] },
  });

  // Fetch settings on mount
  useEffect(() => {
    if (!employerId || userRole !== "Admin") return;

    const fetchEmployerSettings = async () => {
      try {
        const response = await axios.get(`/api/setting/${employerId}`);
        if (response.data.success) {
          setSettings(response.data.data);
        }
      } catch (error) {
        toast.error("Failed to fetch settings");
        console.error("Error fetching settings:", error);
      }
    };

    fetchEmployerSettings();
  }, [employerId, userRole]);

  // Handle password update
  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (
      !credentials.currentPassword ||
      !credentials.newPassword ||
      !credentials.confirmPassword
    ) {
      toast.error("All fields are required");
      return;
    }

    if (credentials.newPassword !== credentials.confirmPassword) {
      toast.error("New password and confirm password do not match");
      return;
    }

    setIsLoading(true);
    try {
      const response = await axios.post(
        `/api/update-password/${session.user.id}`,
        {
          currentPassword: credentials.currentPassword,
          newPassword: credentials.newPassword,
        }
      );

      if (response.data.success) {
        toast.success("Password updated successfully!");
        setCredentials({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
      } else {
        toast.error(response.data.message || "Password update failed");
      }
    } catch (error) {
      toast.error("An error occurred, please try again");
      console.error("Password update error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Save settings to backend
  const saveSettings = async () => {
    setIsLoading(true);
    try {
      const response = await axios.put(`/api/setting/${employerId}`, settings);
      if (response.data.success) {
        toast.success("Settings saved successfully");
      } else {
        toast.error("Failed to save settings");
      }
    } catch (error) {
      toast.error("Error saving settings");
      console.error("Error saving settings:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Update nested settings
  const updateNestedSetting = (path, value) => {
    setSettings((prev) => {
      const parts = path.split(".");
      const newState = { ...prev };
      let current = newState;
      for (let i = 0; i < parts.length - 1; i++) {
        current = current[parts[i]] = { ...current[parts[i]] };
      }
      current[parts[parts.length - 1]] = value;
      return newState;
    });
  };

  // Add tax bracket
  const addTaxBracket = (period) => {
    const brackets = settings.tax.paye[period.toLowerCase()];
    const lastBracket = brackets[brackets.length - 1];
    const newBracket = {
      min: lastBracket.max,
      max: lastBracket.max * 1.5,
      rate: lastBracket.rate + 5,
      subtract: lastBracket.subtract * 1.2,
    };
    updateNestedSetting(`tax.paye.${period.toLowerCase()}`, [
      ...brackets,
      newBracket,
    ]);
  };

  // Test email connection
  const testEmailConnection = async () => {
    setTestLoading(true);
    try {
      const response = await axios.post("/api/email/test", settings.email);
      if (response.data.success) {
        toast.success("Email connection successful!");
      } else {
        throw new Error(response.data.message || "Email test failed");
      }
    } catch (error) {
      toast.error("Email test failed", { description: error.message });
      console.error("Email test error:", error);
    } finally {
      setTestLoading(false);
    }
  };

  // Holiday management
  const addHoliday = () => {
    if (!holidayName.trim()) {
      toast.error("Holiday name is required");
      return;
    }

    const newHoliday = {
      date: selectedDate.toISOString(),
      name: holidayName.trim(),
      type: holidayType,
    };

    const existingHolidayIndex = settings.holidays.list.findIndex(
      (holiday) => holiday.date.split("T")[0] === newHoliday.date.split("T")[0]
    );

    if (existingHolidayIndex !== -1) {
      const updatedHolidays = [...settings.holidays.list];
      updatedHolidays[existingHolidayIndex] = newHoliday;
      updateNestedSetting("holidays.list", updatedHolidays);
      toast.success("Holiday updated successfully");
    } else {
      updateNestedSetting("holidays.list", [
        ...settings.holidays.list,
        newHoliday,
      ]);
      toast.success("Holiday added successfully");
    }

    setHolidayName("");
    setHolidayType("public");
  };

  const removeHoliday = (index) => {
    const updatedHolidays = [...settings.holidays.list];
    updatedHolidays.splice(index, 1);
    updateNestedSetting("holidays.list", updatedHolidays);
    toast.success("Holiday removed successfully");
  };

  const selectedDateHoliday = settings.holidays.list.find(
    (holiday) =>
      holiday.date.split("T")[0] === selectedDate.toISOString().split("T")[0]
  );

  useEffect(() => {
    if (selectedDateHoliday) {
      setHolidayName(selectedDateHoliday.name);
      setHolidayType(selectedDateHoliday.type);
    } else {
      setHolidayName("");
      setHolidayType("public");
    }
  }, [selectedDate, selectedDateHoliday]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50"
        >
          <div className="flex h-full">
            <motion.div
              variants={sidebarVariants}
              animate={isMobileMenuOpen ? "open" : "open"}
              className="absolute md:relative w-64 h-full bg-background text-foreground border-r"
            >
              <div className="p-4 border-b flex justify-between items-center">
                <h2 className="text-xl font-bold">System Settings</h2>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="md:hidden"
                >
                  {/* <X className="w-5 h-5" /> */}
                </button>
              </div>
              <nav className="p-2 space-y-1">
                {getTabs(userRole).map((tab) => (
                  <motion.button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg ${
                      activeTab === tab.id
                        ? "bg-blue-50 text-foreground"
                        : "hover:bg-gray-50"
                    }`}
                  >
                    {/* {tab.icon} */}
                    <span>{tab.label}</span>
                  </motion.button>
                ))}
              </nav>
            </motion.div>

            <motion.div
              key={activeTab}
              variants={contentVariants}
              initial="hidden"
              animate="visible"
              className="flex-1 bg-background text-foreground overflow-y-auto"
            >
              <div className="p-6 max-w-3xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                  <h3 className="text-2xl font-bold">
                    {getTabs(userRole).find((t) => t.id === activeTab)?.label}
                  </h3>
                  <div className="flex gap-2">
                    <button
                      onClick={saveSettings}
                      disabled={isLoading}
                      className="flex items-center gap-2 px-4 py-2 bg-[#E83A45] text-background rounded-lg disabled:opacity-50"
                    >
                      {/* <Save className="w-4 h-4" /> */}
                      {isLoading ? "Saving..." : "Save"}
                    </button>
                    <button
                      onClick={() => setIsOpen(false)}
                      className="p-2 hover:bg-gray-100 rounded-lg"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {activeTab === "company" && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="relative group">
                        <Label className="cursor-pointer">
                          <Input

                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              const file = e.target.files[0];
                              if (file) {
                                const reader = new FileReader();
                                reader.onload = () => {
                                  updateNestedSetting(
                                    "company.logo",
                                    reader.result
                                  );
                                };
                                reader.readAsDataURL(file);
                              }
                            }}
                            className="hidden"
                          />
                          {settings.company.logo ? (
                            <Image
                              src={settings.company.logo}
                              width={96}
                              height={96}
                              className="rounded-lg object-cover border"
                              alt="Company logo"
                            />
                          ) : (
                            <div className="w-24 h-24 rounded-lg border-2 border-dashed flex items-center justify-center">
                              {/* <Plus className="w-8 h-8 text-muted-foreground" /> */}
                            </div>
                          )}
                        </Label>
                      </div>
                      <div className="flex-1">
                        <Label>Company Name</Label>
                        <Input className="bg-background shadow text-foreground"

                          value={settings.company.name}
                          onChange={(e) =>
                            updateNestedSetting("company.name", e.target.value)
                          }
                        />
                      </div>
                    </div>
                      <div className="flex-1">
                      <Label>Address</Label>
                      <Input className="bg-background shadow text-foreground"

                        value={settings.company.address}
                        onChange={(e) =>
                          updateNestedSetting("company.address", e.target.value)
                        }
                      />
                    </div>
                    <div className="flex-1">
                      <Label>Email Address</Label>
                      <Input className="bg-background shadow text-foreground"

                        value={settings.company.email}
                        onChange={(e) =>
                          updateNestedSetting("company.email", e.target.value)
                        }
                      />
                    </div>
                    <div className="flex-1">
                      <Label>Phone Number</Label>
                      <Input className="bg-background shadow text-foreground"

                        value={settings.company.phone}
                        onChange={(e) =>
                          updateNestedSetting("company.phone", e.target.value)
                        }
                      />
                    </div>
                      <div className="flex-1">
                      <Label>Npf Number</Label>
                      <Input className="bg-background shadow text-foreground"

                        value={settings.company.npfNumber}
                        onChange={(e) =>
                          updateNestedSetting("company.npfNumber", e.target.value)
                        }
                      />
                    </div>

                  </div>
                )}

                {activeTab === "payroll" && (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-4">
                      <div>
                        <Label>Base Hours/Week</Label>
                        <Input className="bg-background shadow text-foreground"

                          type="number"
                          value={settings.payroll.baseHoursPerWeek}
                          onChange={(e) =>
                            updateNestedSetting(
                              "payroll.baseHoursPerWeek",
                              Number(e.target.value)
                            )
                          }
                        />
                      </div>
                      <div>
                        <Label>Overtime Multiplier</Label>
                        <Input className="bg-background shadow text-foreground"

                          type="number"
                          step="0.1"
                          value={settings.payroll.overtimeMultiplier}
                          onChange={(e) =>
                            updateNestedSetting(
                              "payroll.overtimeMultiplier",
                              Number(e.target.value)
                            )
                          }
                        />
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <Label>Payment Due Days</Label>
                        <Input className="bg-background shadow text-foreground"

                          type="number"
                          value={settings.payroll.paymentDueDays}
                          onChange={(e) =>
                            updateNestedSetting(
                              "payroll.paymentDueDays",
                              Number(e.target.value)
                            )
                          }
                        />
                      </div>
                      <div>
                        <Label>Working Days/Week</Label>
                        <Input className="bg-background shadow text-foreground"

                          type="number"
                          value={settings.payroll.workingDaysPerWeek}
                          onChange={(e) =>
                            updateNestedSetting(
                              "payroll.workingDaysPerWeek",
                              Number(e.target.value)
                            )
                          }
                        />
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "tax" && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>ACC Employee (%)</Label>
                        <Input className="bg-background shadow text-foreground"

                          type="number"
                          value={settings.tax.acc.employee}
                          onChange={(e) =>
                            updateNestedSetting(
                              "tax.acc.employee",
                              Number(e.target.value)
                            )
                          }
                        />
                      </div>
                      <div>
                        <Label>ACC Employer (%)</Label>
                        <Input className="bg-background shadow text-foreground"

                          type="number"
                          value={settings.tax.acc.employer}
                          onChange={(e) =>
                            updateNestedSetting(
                              "tax.acc.employer",
                              Number(e.target.value)
                            )
                          }
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>NPF Employee (%)</Label>
                        <Input className="bg-background shadow text-foreground"

                          type="number"
                          value={settings.tax.npf.employee}
                          onChange={(e) =>
                            updateNestedSetting(
                              "tax.npf.employee",
                              Number(e.target.value)
                            )
                          }
                        />
                      </div>
                      <div>
                        <Label>NPF Employer (%)</Label>
                        <Input className="bg-background shadow text-foreground"

                          type="number"
                          value={settings.tax.npf.employer}
                          onChange={(e) =>
                            updateNestedSetting(
                              "tax.npf.employer",
                              Number(e.target.value)
                            )
                          }
                        />
                      </div>
                    </div>
                    <div className="border-t pt-4">
                      <div className="flex justify-between items-center mb-4">
                        <h4 className="font-medium">PAYE Tax Brackets</h4>
                        <Select
                          value={selectedPayPeriod}
                          onValueChange={setSelectedPayPeriod}
                        >
                          <SelectTrigger className="w-[180px]">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Weekly">Weekly</SelectItem>
                            <SelectItem value="Fortnightly">
                              Fortnightly
                            </SelectItem>
                            <SelectItem value="Monthly">Monthly</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      {settings.tax.paye[selectedPayPeriod.toLowerCase()].map(
                        (bracket, index) => (
                          <div
                            key={index}
                            className="grid grid-cols-4 gap-4 mb-2"
                          >
                            <Input className="bg-background shadow text-foreground"

                              type="number"
                              value={bracket.min}
                              onChange={(e) => {
                                const updated = [
                                  ...settings.tax.paye[
                                    selectedPayPeriod.toLowerCase()
                                  ],
                                ];
                                updated[index].min = Number(e.target.value);
                                updateNestedSetting(
                                  `tax.paye.${selectedPayPeriod.toLowerCase()}`,
                                  updated
                                );
                              }}
                            />
                            <Input className="bg-background shadow text-foreground"

                              type="number"
                              value={bracket.max}
                              onChange={(e) => {
                                const updated = [
                                  ...settings.tax.paye[
                                    selectedPayPeriod.toLowerCase()
                                  ],
                                ];
                                updated[index].max = Number(e.target.value);
                                updateNestedSetting(
                                  `tax.paye.${selectedPayPeriod.toLowerCase()}`,
                                  updated
                                );
                              }}
                            />
                            <Input className="bg-background shadow text-foreground"

                              type="number"
                              value={bracket.rate}
                              onChange={(e) => {
                                const updated = [
                                  ...settings.tax.paye[
                                    selectedPayPeriod.toLowerCase()
                                  ],
                                ];
                                updated[index].rate = Number(e.target.value);
                                updateNestedSetting(
                                  `tax.paye.${selectedPayPeriod.toLowerCase()}`,
                                  updated
                                );
                              }}
                            />
                            <Input className="bg-background shadow text-foreground"

                              type="number"
                              value={bracket.subtract}
                              onChange={(e) => {
                                const updated = [
                                  ...settings.tax.paye[
                                    selectedPayPeriod.toLowerCase()
                                  ],
                                ];
                                updated[index].subtract = Number(
                                  e.target.value
                                );
                                updateNestedSetting(
                                  `tax.paye.${selectedPayPeriod.toLowerCase()}`,
                                  updated
                                );
                              }}
                            />
                          </div>
                        )
                      )}
                      <button
                        onClick={() => addTaxBracket(selectedPayPeriod)}
                        className="flex items-center gap-2 text-blue-600"
                      >
                        {/* <Plus className="w-4 h-4" /> */}
                        Add Tax Bracket
                      </button>
                    </div>
                  </div>
                )}

                {activeTab === "calendar" && (
                  <div className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div className=" p-4 rounded-lg">
                          <Calendar
                            mode="single"
                            selected={selectedDate}
                            onSelect={(date) =>
                              setSelectedDate(date || new Date())
                            }
                            className="rounded-md border"
                            modifiers={{
                              holiday: settings.holidays.list.map(
                                (holiday) => new Date(holiday.date)
                              ),
                            }}
                            modifiersStyles={{
                              holiday: {
                                fontWeight: "bold",
                                backgroundColor: "rgba(0, 128, 0, 0.1)",
                                color: "green",
                              },
                            }}
                          />
                        </div>
                        <div className="space-y-4">
                          <div>
                            <Label>Holiday Name</Label>
                            <Input className="bg-background shadow text-foreground"

                              value={holidayName}
                              onChange={(e) => setHolidayName(e.target.value)}
                              placeholder="e.g. Christmas Day"
                            />
                          </div>
                          <div>
                            <Label>Holiday Type</Label>
                            <Select
                              value={holidayType}
                              onValueChange={setHolidayType}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="public">
                                  Public Holiday
                                </SelectItem>
                                <SelectItem value="special">
                                  Special Holiday
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="flex gap-2 mt-4">
                            <button
                              onClick={addHoliday}
                              className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg"
                            >
                              {/* <Plus className="w-4 h-4" /> */}
                              {selectedDateHoliday
                                ? "Update Holiday"
                                : "Add Holiday"}
                            </button>
                            {selectedDateHoliday && (
                              <button
                                onClick={() => {
                                  const index =
                                    settings.holidays.list.findIndex(
                                      (h) =>
                                        h.date.split("T")[0] ===
                                        selectedDate.toISOString().split("T")[0]
                                    );
                                  if (index !== -1) removeHoliday(index);
                                }}
                                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg"
                              >
                                <Trash2 className="w-4 h-4" />
                                Remove
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                      <div>
                        <h4 className="font-medium mb-3">Holiday List</h4>
                        <div className="border rounded-lg divide-y max-h-96 overflow-y-auto">
                          {settings.holidays.list.length === 0 ? (
                            <div className="p-4 text-gray-500 text-center">
                              No holidays added yet
                            </div>
                          ) : (
                            settings.holidays.list
                              .sort(
                                (a, b) => new Date(a.date) - new Date(b.date)
                              )
                              .map((holiday, index) => (
                                <div
                                  key={index}
                                  className="p-3 flex justify-between items-center"
                                >
                                  <div>
                                    <div className="font-medium">
                                      {holiday.name}
                                    </div>
                                    <div className="text-sm text-gray-500 flex items-center gap-2">
                                      <span>
                                        {format(
                                          new Date(holiday.date),
                                          "MMMM d, yyyy"
                                        )}
                                      </span>
                                      <span
                                        className={`px-2 py-0.5 text-xs rounded-full ${
                                          holiday.type === "public"
                                            ? "bg-green-100 text-green-800"
                                            : "bg-purple-100 text-purple-800"
                                        }`}
                                      >
                                        {holiday.type === "public"
                                          ? "Public"
                                          : "Special"}
                                      </span>
                                    </div>
                                  </div>
                                  <button
                                    onClick={() => removeHoliday(index)}
                                    className="p-1 hover:bg-gray-100 rounded"
                                  >
                                    <Trash2 className="w-4 h-4 text-red-500" />
                                  </button>
                                </div>
                              ))
                          )}
                        </div>
                        <div className="mt-4 p-4 bg-muted rounded-lg">
                          <h5 className="font-medium mb-2">
                            Holiday Information
                          </h5>
                          <ul className="list-disc list-inside space-y-1 text-sm">
                            <li>
                              Public holidays are paid days off for all
                              employees
                            </li>
                            <li>
                              Special holidays may be company-specific or
                              optional
                            </li>
                            <li>
                              Holidays affect time entry and payroll
                              calculations
                            </li>
                            <li>Add recurring holidays each year as needed</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* {activeTab === "email" && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Company Email</Label>
                        <Input className="bg-background shadow text-foreground"

                          value={settings.email.companyEmail}
                          onChange={(e) =>
                            updateNestedSetting(
                              "email.companyEmail",
                              e.target.value
                            )
                          }
                        />
                      </div>
                      <div>
                        <Label>Company Name</Label>
                        <Input className="bg-background shadow text-foreground"

                          value={settings.email.companyName}
                          onChange={(e) =>
                            updateNestedSetting(
                              "email.companyName",
                              e.target.value
                            )
                          }
                        />
                      </div>
                    </div>
                    <div>
                      <Label>App Password</Label>
                      <Input className="bg-background shadow text-foreground"

                        type="password"
                        value={settings.email.appPassword}
                        onChange={(e) =>
                          updateNestedSetting(
                            "email.appPassword",
                            e.target.value
                          )
                        }
                      />
                    </div>
                    <div className="bg-card border border-border rounded-lg p-6">
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-semibold">
                          Email Configuration
                        </h3>
                        <div className="flex gap-4">
                          <button
                            onClick={() =>
                              setShowEmailInstructions(!showEmailInstructions)
                            }
                            className="flex items-center gap-2 px-3 py-1.5 bg-muted text-foreground rounded-md hover:bg-muted/80"
                          >
                            <AlertCircle className="w-4 h-4" />
                            Setup Instructions
                          </button>
                          <button
                            onClick={testEmailConnection}
                            disabled={testLoading}
                            className="flex items-center gap-2 px-3 py-1.5 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-50"
                          >
                            <Mail className="w-4 h-4" />
                            {testLoading ? "Testing..." : "Test Connection"}
                          </button>
                        </div>
                      </div>
                      {showEmailInstructions && (
                        <div className="mt-4 p-4 bg-muted rounded-lg">
                          <h4 className="font-medium mb-2">
                            Gmail App Password Instructions:
                          </h4>
                          <ol className="list-decimal list-inside space-y-2 text-sm">
                            <li>Go to your Google Account Security page</li>
                            <li>
                              Enable 2-Step Verification if not already enabled
                            </li>
                            <li>
                              Under &quot;Signing in to Google&quot;, select App
                              passwords
                            </li>
                            <li>
                              Select app type &quot;Other&quot; and enter
                              &quot;HRMS App&quot; as name
                            </li>
                            <li>
                              Click Generate and use the provided password
                            </li>
                          </ol>
                        </div>
                      )}
                    </div>
                  </div>
                )} */}

                {activeTab === "security" && (
                  <form onSubmit={handleUpdatePassword} className="space-y-6">
                    <div className="space-y-1">
                      <Label>Current Password</Label>
                      <Input className="bg-background shadow text-foreground"

                        type={showPassword ? "text" : "password"}
                        placeholder="Enter your current password"
                        value={credentials.currentPassword}
                        onChange={(e) =>
                          setCredentials({
                            ...credentials,
                            currentPassword: e.target.value,
                          })
                        }
                        disabled={isLoading}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>New Password</Label>
                      <Input className="bg-background shadow text-foreground"

                        type={showPassword ? "text" : "password"}
                        placeholder="Enter your new password"
                        value={credentials.newPassword}
                        onChange={(e) =>
                          setCredentials({
                            ...credentials,
                            newPassword: e.target.value,
                          })
                        }
                        disabled={isLoading}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>Confirm New Password</Label>
                      <Input className="bg-background shadow text-foreground"

                        type={showPassword ? "text" : "password"}
                        placeholder="Confirm your new password"
                        value={credentials.confirmPassword}
                        onChange={(e) =>
                          setCredentials({
                            ...credentials,
                            confirmPassword: e.target.value,
                          })
                        }
                        disabled={isLoading}
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-[#E83A45] text-background rounded-lg disabled:opacity-50"
                      disabled={isLoading}
                    >
                      {isLoading ? "Updating..." : "Update Password"}
                    </button>
                  </form>
                )}
              </div>
            </motion.div>
          </div>
          <button
            onClick={() => setIsMobileMenuOpen(true)}
            className="absolute top-4 left-4 p-2 bg-white text-foreground rounded-lg shadow-lg md:hidden"
          >
            <Menu className="w-5 h-5" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SettingsModal;
