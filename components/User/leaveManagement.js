"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FileBarChart, Filter, Download } from "lucide-react";
import { format } from "date-fns";
import axios from "@/lib/axiosInstance";
import { toast } from "sonner";
import LoadingSpinner from "@/components/Others/spinner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const ANIMATION_VARIANTS = {
  container: {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.3,
        when: "beforeChildren",
        staggerChildren: 0.1,
      },
    },
  },
  item: {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: "spring", stiffness: 300, damping: 24 },
    },
  },
};

const LeaveManagementReport = ({ onClose, employeeId, type = "leave" }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [leaveData, setLeaveData] = useState([]);
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [leaveBalances, setLeaveBalances] = useState([]);
  const [filters, setFilters] = useState({
    leaveType: "all",
    status: "all",
  });
  const [summaryStats, setSummaryStats] = useState({
    total: 0,
    approved: 0,
    rejected: 0,
    pending: 0,
    byType: {},
  });

  useEffect(() => {
    fetchLeaveReportData();
    fetchLeaveTypes();
  }, []);

  useEffect(() => {
    const fetchLeaveBalances = async () => {
      console.log("hit");
      try {
        const response = await axios.get(
          `/api/users/leaveBalance/?employeeId=${employeeId}`
        );
        console.log(response.data);
        setLeaveBalances(response.data.leaveBalances);
      } catch (error) {
        toast.error("Error fetching leave balances:", error);
      }
    };

    if (type === "leave") {
      fetchLeaveBalances();
    }
  }, [employeeId, type]);

  useEffect(() => {
    calculateSummaryStats(leaveData);
  }, [leaveData, filters]);

  const fetchLeaveTypes = async () => {
    try {
      const response = await axios.get(
        `/api/employees/leave?employerId=CLIENT-${employeeId.split("-")[0]}`
      );
      setLeaveTypes(response.data.data);
    } catch (error) {
      toast.error("Error fetching leave types:", error);
    }
  };

  const fetchLeaveReportData = async () => {
    setIsLoading(true);
    try {
      // Fetch all leave requests for the current employee or team
      const response = await axios.get(
        `/api/users/request/${employeeId}?type=leave`
      );
      setLeaveData(response.data.requests || []);
    } catch (error) {
      toast.error("Error fetching leave report data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const calculateSummaryStats = (data) => {
    const filtered = filterLeaveData(data);

    const stats = {
      total: filtered.length,
      approved: filtered.filter((item) => item.status === "Approved").length,
      rejected: filtered.filter((item) => item.status === "Rejected").length,
      pending: filtered.filter((item) => item.status === "Pending").length,
      byType: {},
    };

    // Calculate by leave type
    filtered.forEach((leave) => {
      if (!stats.byType[leave.leaveType]) {
        stats.byType[leave.leaveType] = 0;
      }
      stats.byType[leave.leaveType]++;
    });

    setSummaryStats(stats);
  };

  const filterLeaveData = (data) => {
    return data?.filter((item) => {
      const matchesType =
        filters.leaveType === "all" || item.leaveType === filters.leaveType;
      const matchesStatus =
        filters.status === "all" || item.status === filters.status;

      return matchesType && matchesStatus;
    });
  };

  return (
    <motion.div
      variants={ANIMATION_VARIANTS.container}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="w-full max-w-2xl px-4 py-4 mx-auto"
    >
      <Card className=" border-white/10">
        <CardHeader className="p-0 pb-4 ">
          <CardTitle className="flex justify-between items-center text-2xl font-bold text-foreground">
            <div className="flex items-center">
              <FileBarChart className="mr-2 h-6 w-6" />
              Leave Management Report
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0 px-0 py-0">
          {isLoading ? (
            <div className="flex justify-center items-center h-64">
              <LoadingSpinner
                variant="pulse"
                size="large"
                text="Loading report data..."
              />
            </div>
          ) : (
            <motion.div
              variants={ANIMATION_VARIANTS.container}
              className="space-y-6"
            >
              {/* Filters Section */}
              <motion.div
                variants={ANIMATION_VARIANTS.item}
                className="bg-background/5 rounded-lg border border-background/10"
              >
                <div className="mb-4 flex items-center ">
                  <Filter className="h-4 w-4 mr-2 text-foreground" />
                  <h3 className="text-sm font-medium text-foreground ">
                    Filters
                  </h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-foreground mb-1">
                      Leave Type
                    </label>
                    <Select
                      value={filters.leaveType}
                      onValueChange={(value) =>
                        setFilters((prev) => ({ ...prev, leaveType: value }))
                      }
                    >
                      <SelectTrigger className="bg-background/5 border-background/10 text-foreground hover:bg-red_foreground hover:text-background ">
                        <SelectValue placeholder="All Types" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Types</SelectItem>
                        {leaveTypes.map((type) => (
                          <SelectItem key={type._id} value={type.leave}>
                            {type.leave}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-xs text-foreground mb-1">
                      Status
                    </label>
                    <Select
                      value={filters.status}
                      onValueChange={(value) =>
                        setFilters((prev) => ({ ...prev, status: value }))
                      }
                    >
                      <SelectTrigger className="hover:bg-red_foreground hover:text-background  bg-background/5 border-background/10 text-foreground">
                        <SelectValue placeholder="All Status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Status</SelectItem>
                        <SelectItem value="Approved">Approved</SelectItem>
                        <SelectItem value="Rejected">Rejected</SelectItem>
                        <SelectItem value="Pending">Pending</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </motion.div>

              {/* Summary Stats Cards */}
              <motion.div
                variants={ANIMATION_VARIANTS.item}
                className="grid grid-cols-2 md:grid-cols-4 gap-4"
              >
                <Card className="bg-blue-600/10 border-blue-500/20">
                  <CardContent className="p-4">
                    <p className="text-xs text-foreground">Total Leaves</p>
                    <h3 className="text-2xl font-bold text-foreground">
                      {summaryStats.total}
                    </h3>
                  </CardContent>
                </Card>
                <Card className="bg-green-600/10 border-green-500/20">
                  <CardContent className="p-4">
                    <p className="text-xs text-foreground">Approved</p>
                    <h3 className="text-2xl font-bold text-foreground">
                      {summaryStats.approved}
                    </h3>
                  </CardContent>
                </Card>
                <Card className="bg-red-600/10 border-red-500/20">
                  <CardContent className="p-4">
                    <p className="text-xs text-foreground">Rejected</p>
                    <h3 className="text-2xl font-bold text-foreground">
                      {summaryStats.rejected}
                    </h3>
                  </CardContent>
                </Card>
                <Card className="bg-yellow-600/10 border-yellow-500/20">
                  <CardContent className="p-4">
                    <p className="text-xs text-foreground">Pending</p>
                    <h3 className="text-2xl font-bold text-foreground">
                      {summaryStats.pending}
                    </h3>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Leave Types Summary */}
              <motion.div
                variants={ANIMATION_VARIANTS.item}
                className="bg-background/5 p-0 pb-4  rounded-lg border border-background/10"
              >
                <h3 className="text-sm font-medium text-foreground mb-3">
                  Leave Distribution by Type
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {Object.entries(summaryStats.byType).map(([type, count]) => (
                    <div key={type} className="bg-background/5 p-3 rounded-md shadow-md">
                      <p className="text-xs text-foreground mb-2">{type}</p>
                      <p className="text-lg font-semibold text-foreground">
                        {count} {count === 1 ? "Request" : "Requests"}
                      </p>
                    </div>
                  ))}
                </div>
              </motion.div>

              {/* Leave Balances Section */}
              <motion.div
                variants={ANIMATION_VARIANTS.item}
                className="bg-background/5 p-0 !m-0 rounded-lg border border-background/10"
              >
                <h3 className="text-sm font-medium text-foreground mb-3">
                  Leave Balances
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {leaveBalances && leaveBalances.length > 0 ? (
                    leaveBalances.map((balance) => (
                      <div
                        key={balance._id}
                        className="bg-background/5 p-3 rounded-md shadow-md "
                      >
                        <p className="text-xs text-foreground flex justify-left ">
                          {
                            leaveTypes.find(
                              (type) => type._id === balance.leaveId
                            )?.leave
                          }
                        </p>
                        <div className="flex items-end justify-between">
                          <p className="text-lg font-semibold text-foreground">
                            {balance.available} days
                          </p>
                          <p className="text-xs text-foreground">
                            of {balance.total} total
                          </p>
                        </div>
                        <div className="w-full bg-background/10 rounded-full h-1.5 mt-2">
                          <div
                            className="bg-blue-500 h-1.5 rounded-full"
                            style={{
                              width: `${
                                (balance.remaining / balance.total) * 100
                              }%`,
                            }}
                          ></div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-3 text-center py-4 text-foreground">
                      No leave balance information available
                    </div>
                  )}
                </div>
              </motion.div>

            
            </motion.div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default LeaveManagementReport;
