import React, { useState, useEffect } from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import axios from '@/lib/axiosInstance';
import { Toaster, toast } from "sonner";
import { useSession } from "next-auth/react";
import {
  LogIn,
  Coffee,
  LogOut,
  Clock,
  Calendar,
  Bell,
  User,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import LoadingSpinner from "../Others/spinner";

const timeUtils = {
  calculateDuration: (startTime, endTime) => {
    if (!startTime || !endTime) return 0;
    return Math.floor((new Date(endTime) - new Date(startTime)) / (1000 * 60)); // Duration in minutes
  },

  calculateTotalBreakTime: (breaks) => {
    return breaks.reduce((total, breakPeriod) => {
      if (breakPeriod.breakIn && breakPeriod.breakOut) {
        return (
          total +
          timeUtils.calculateDuration(breakPeriod.breakIn, breakPeriod.breakOut)
        );
      }
      return total;
    }, 0);
  },

  formatDuration: (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  },

  formatTime: (date) => {
    if (!date) return null;
    return new Date(date).toLocaleTimeString();
  },
};

const AttendanceCard = ({
  icon: Icon,
  title,
  description,
  bgColor,
  onClick,
  disabled,
  index,
}) => (
  <motion.div
    initial={{ opacity: 0, y: 50 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay: index * 0.1 }}
  >
    <motion.div
      whileHover={
        !disabled
          ? {
              scale: 1.02,
              transition: { duration: 0.2 },
            }
          : {}
      }
      whileTap={!disabled ? { scale: 0.98 } : {}}
    >
      <Card
        className={`${bgColor} relative overflow-hidden cursor-pointer border-none shadow-lg h-[130px] ${
          disabled ? "opacity-50" : "hover:shadow-xl"
        }`}
        onClick={!disabled ? onClick : undefined}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-black/20" />
        <div className="absolute -right-4 -top-4 w-24 h-24 blur-3xl bg-white/20 rounded-full" />

        <CardHeader className="flex flex-col items-start h-full justify-center relative  p-6">
          <motion.div
            initial={{ scale: 1 }}
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="bg-white/10 p-2 rounded-lg"
          >
            <Icon size={24} className="text-white" />
          </motion.div>

          <CardTitle className="text-md mt-4 text-white font-bold">
            {title}
          </CardTitle>
          <CardDescription className="text-white/90 text-sm font-medium mt-1">
            {description}
          </CardDescription>
        </CardHeader>
      </Card>
    </motion.div>
  </motion.div>
);

const AttendanceSummary = () => {
  const { data: session } = useSession();
  const employeeId = session?.user?.username;
  const [loading, setLoading] = useState(true);

  const [state, setState] = useState({
    _id: null,
    employeeName: "",
    checkInTime: null,
    checkOutTime: null,
    breaks: [], // Array of {breakIn: Date, breakOut: Date}
    totalWorkingHours: null,
    isOnBreak: false,
    date: new Date().toLocaleDateString(),
  });

  // New state for leave balances
  const [leaveLoading, setLeaveLoading] = useState(true);
  const [leaveBalances, setLeaveBalances] = useState([]);
  const [leaves, setLeaves] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      if (!employeeId) return;

      try {
        setLoading(true);

        // First get employee name - separate try-catch to ensure we get the name even if attendance fails
        try {
          const employeeRes = await axios.get(`/api/employees/${employeeId}`);
          setState((prev) => ({
            ...prev,
            employeeName: employeeRes.data.data,
          }));
        } catch (error) {
          console.warn("Failed to fetch employee name:", error);
          toast.error("Error loading employee data");
        }

        // Then try to get attendance data
        try {
          const attendanceRes = await axios.get(
            `/api/users/attendance/${employeeId}`
          );
          const todayAttendance = attendanceRes.data.attendance[attendanceRes.data.attendance.length - 1 ];
console.log("Attendance data:", todayAttendance);
          // Check if we have today's attendance
          if (
            todayAttendance &&
            new Date(todayAttendance.date).toLocaleDateString() ===
              new Date().toLocaleDateString()
          ) {
            setState((prev) => ({
              ...prev,
              ...todayAttendance,
              breaks: todayAttendance.breaks || [],
            }));
          }
          // If no attendance found or not today's, we'll use the default state (which already has the employee name)
        } catch (error) {
          // If attendance data doesn't exist, we just continue with default state
          console.log("No attendance record found for today");
        }
      } catch (error) {
        console.warn("General error in loadData:", error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [employeeId]);

  // New useEffect to fetch leave balances
  useEffect(() => {
    const fetchLeaveBalances = async () => {
      if (!employeeId) return;
      try {
        setLeaveLoading(true);
        const employerId = `CLIENT-${employeeId.split("-")[0]}`;
        const response = await axios.get(
          `/api/users/leaveBalance?employeeId=${employeeId}`
        );
        const responseLeaves = await axios.get(
          `/api/employees/leave?employerId=${employerId}`
        );
        // Assuming response.data.leaveBalances holds an array of leave balance objects
        setLeaveBalances(response.data.leaveBalances || []);
        setLeaves(responseLeaves.data.data || []);
      } catch (error) {
        console.error("Error fetching leave balances:", error);
        toast.error("Failed to load leave balances");
      } finally {
        setLeaveLoading(false);
      }
    };
    fetchLeaveBalances();
  }, [employeeId]);

  const handleAttendanceAction = async (action) => {
    if (!employeeId) {
      toast.error("Please log in first");
      return;
    }

    try {
      switch (action) {
        case "check-in": {
          if (!state.checkInTime) {
            const attendanceData = {
              employeeId,
              checkInTime: new Date(),
              date: new Date(),
              breaks: [],
            };

            const response = await axios.post(
              `/api/users/attendance/${employeeId}`,
              attendanceData
            );
            setState((prev) => ({
              ...prev,
              ...attendanceData,
              _id: response.data._id,
            }));
            toast.success(`Welcome ${state.employeeName}`);
          }
          break;
        }

        case "break": {
          const newBreaks = [...state.breaks];
          if (!state.isOnBreak) {
            // Start break
            newBreaks.push({ breakIn: new Date() });
            setState((prev) => ({
              ...prev,
              breaks: newBreaks,
              isOnBreak: true,
            }));

            await axios.put(`/api/users/attendance/${employeeId}`, {
              _id: state._id,
              breaks: newBreaks,
              isOnBreak: true,
            });

            toast.info("Break started");
          } else {
            // End break
            const currentBreak = newBreaks[newBreaks.length - 1];
            currentBreak.breakOut = new Date();

            // Calculate total break time
            const totalBreakMinutes =
              timeUtils.calculateTotalBreakTime(newBreaks);

            await axios.put(`/api/users/attendance/${employeeId}`, {
              _id: state._id,
              breaks: newBreaks,
              isOnBreak: false,
              totalBreakDuration: timeUtils.formatDuration(totalBreakMinutes),
            });

            setState((prev) => ({
              ...prev,
              breaks: newBreaks,
              isOnBreak: false,
            }));
            toast.info("Break ended");
          }
          break;
        }

        case "check-out": {
          if (state.checkInTime && !state.checkOutTime && !state.isOnBreak) {
            const checkOutTime = new Date();
            const totalMinutes = timeUtils.calculateDuration(
              state.checkInTime,
              checkOutTime
            );
            const totalBreakMinutes = timeUtils.calculateTotalBreakTime(
              state.breaks
            );
            const actualWorkMinutes = totalMinutes - totalBreakMinutes;

            const finalData = {
              _id: state._id,
              checkOutTime,
              totalWorkingHours: timeUtils.formatDuration(actualWorkMinutes),
              totalBreakDuration: timeUtils.formatDuration(totalBreakMinutes),
            };

            await axios.put(`/api/users/attendance/${employeeId}`, finalData);
            setState((prev) => ({
              ...prev,
              ...finalData,
            }));
            toast.success("Check-out successful");
          }
          break;
        }
      }
    } catch (error) {
      toast.error("An error occurred");
      console.error("Error:", error);
    }
  };

  if (loading) {
    return (
      <LoadingSpinner
        variant="pulse"
        size="large"
        text="Processing..."
        fullscreen={true}
      />
    );
  }

  const currentBreak = state.breaks[state.breaks.length - 1];
  const totalBreakMinutes = timeUtils.calculateTotalBreakTime(state.breaks);
  const breakDisplay = state.isOnBreak
    ? `On Break (${timeUtils.formatDuration(totalBreakMinutes)})`
    : `Breaks: ${timeUtils.formatDuration(totalBreakMinutes)}`;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className=" bg-gradient-to-br from-background via-background/95 to-background"
    >
      <Toaster richColors position="top-right" />

      {/* Header Section */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-primary/5 backdrop-blur-lg border-b border-primary/10"
      >
        <div className="max-w-7xl mx-auto p-4 sm:p-6">
          <div className="flex flex-wrap flex-row justify-center sm:justify-between items-center gap-4 sm:gap-6">
            {/* Date and Employee ID */}
            <motion.div
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="flex items-center gap-3 sm:gap-4"
            >
              <div className="p-2 bg-primary/10 rounded-xl">
                <Calendar className="text-primary w-4 h-4 sm:w-6 sm:h-6" />
              </div>
              <div>
                <h2 className="text-base sm:text-xl font-semibold text-left">
                  {new Date(state.date).toLocaleDateString("en-GB")}
                </h2>
                <p className="text-left text-xs sm:text-sm text-muted-foreground">
                  Employee ID: {employeeId}
                </p>
              </div>
            </motion.div>

            {/* Notification and User Profile */}
            <motion.div
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="flex items-center gap-2 sm:gap-6"
            >
              {/* User Profile */}
              <div className="flex items-center gap-1 sm:gap-3">
                <div className="p-1.5 bg-primary/10 rounded-full">
                  <User size={16} className="text-primary" />
                </div>
                <div>
                  <p className="text-left text-xs sm:text-sm text-muted-foreground">
                    Welcome back,
                  </p>
                  <p className="text-left text-sm sm:text-base font-semibold text-primary">
                    {state.employeeName}
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </motion.div>     

      {/* Attendance Cards Section */}
      <div className="max-w-7xl mx-auto p-4 sm:p-6 pt-6 sm:pt-6">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6"
        >
          <AttendanceCard
            index={0}
            icon={LogIn}
            title={
              state.checkInTime
                ? timeUtils.formatTime(state.checkInTime)
                : "Start your day"
            }
            description="Check in"
            bgColor="bg-gradient-to-br from-emerald-600 to-emerald-800"
            onClick={() => handleAttendanceAction("check-in")}
            disabled={!!state.checkInTime}
          />

          <AttendanceCard
            index={1}
            icon={Coffee}
            title={breakDisplay}
            description={state.isOnBreak ? "End Break" : "Take a Break"}
            bgColor="bg-gradient-to-br from-amber-600 to-amber-800"
            onClick={() => handleAttendanceAction("break")}
            disabled={!state.checkInTime || !!state.checkOutTime}
          />

          <AttendanceCard
            index={2}
            icon={LogOut}
            title={
              state.checkOutTime
                ? timeUtils.formatTime(state.checkOutTime)
                : "End your day"
            }
            description="Check out"
            bgColor="bg-gradient-to-br from-rose-600 to-rose-800"
            onClick={() => handleAttendanceAction("check-out")}
            disabled={
              !state.checkInTime || !!state.checkOutTime || state.isOnBreak
            }
          />

          <AttendanceCard
            index={3}
            icon={Clock}
            title={state.totalWorkingHours || "Not checked out"}
            description="Working hours"
            bgColor="bg-gradient-to-br from-blue-600 to-blue-800"
            disabled={true}
          />
        </motion.div>
      </div>

      {/* Leave Balances Section */}
  
          <div className="px-4 py-5 sm:px-6 bg-primary/5 backdrop-blur-lg border-b border-primary/10">
            <h2 className="text-2xl font-semibold text-foreground">
              Leave Balances
            </h2>
          </div>
          <div className="p-6">
            {leaveLoading ? (
              <div className="flex justify-center items-center py-10">
                <LoadingSpinner
                  variant="pulse"
                  size="medium"
                  text="Loading leave balances..."
                  className="text-primary-500"
                />
              </div>
            ) : (
              <div className={` gap-3 ${leaveBalances.length <= 2 ? 'flex flex-col md:flex-row justify-center items-center' : 'grid place-items-center grid-cols-2 md:grid-cols-3 lg:grid-cols-4'} `}>
              {leaveBalances.length > 0 ? (
                leaveBalances.map(
                  (lb) =>
                    lb.available > 0 && (
                      <div
                        key={lb.leaveId}
                        className="bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-all duration-300 ease-in-out transform hover:-translate-y-1 w-full max-w-xs"
                      >
                        <div className="p-5 b">
                          <div className="flex items-center justify-between mb-2">
                            <h3 className="text-md font-bold text-foreground">
                              {leaves.find((l) => l._id === lb.leaveId)
                                ?.leave || "Leave Type"}
                            </h3>
                            <span className="bg-blue-50 text-blue-600 text-xs font-medium px-2.5 py-0.5 rounded-full">
                              Active
                            </span>
                          </div>
                          <div className="flex items-baseline">
                            <p className="text-3xl font-extrabold text-primary-600 mr-2">
                              {lb.available}
                            </p>
                            <p className="text-sm text-foreground">days</p>
                          </div>
                        </div>
                      </div>
                    )
                )
              ) : (
                <div className="col-span-full text-center py-10">
                  <p className="text-foreground text-lg">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-12 w-12 mx-auto mb-4 text-foreground"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                    No leave balances available
                  </p>
                </div>
              )}
            </div>
            )}
          </div>
      
    </motion.div>
  );
};

export default AttendanceSummary;
