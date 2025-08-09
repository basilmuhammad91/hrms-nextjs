"use client";
import Header from "@/components/Others/breadcumb";
import SettingsModal from "@/components/Others/settingModal";
import LoadingSpinner from "@/components/Others/spinner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import axios from '@/lib/axiosInstance';
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDownRight,
  ArrowUpRight,
  Bell,
  CalendarCheck,
  FileText,
  Headphones,
  Navigation2,
  Settings,
  User2,
  UserCheck,
  Users,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

const EnhancedCard = ({
  title,
  value,
  icon: Icon,
  trend = 0,
  previous = 0,
}) => {
  const isPositiveTrend = trend >= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="relative overflow-hidden rounded-xl bg-background border border-foreground/10 shadow-[0_8px_30px_rgb(0,0,0,0.05)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.1)] transition-all duration-300"
    >
      <div className="p-6">
        <div className="flex items-center justify-between mb-4 ">
          {/* <div className="p-2 rounded-lg bg-foreground/5">
            <Icon className="h-6 w-6 text-foreground/70" />
          </div> */}
          {trend !== 0 && (
            <div
              className={`flex items-center ${
                isPositiveTrend ? "text-emerald-500" : "text-red-500"
              }`}
            >
              {isPositiveTrend ? (
                <ArrowUpRight className="h-4 w-4" />
              ) : (
                <ArrowDownRight className="h-4 w-4" />
              )}
              <span className="text-sm ml-1">{Math.abs(trend)}%</span>
            </div>
          )}
        </div>
        <div className="space-y-2">
          <p className="text-sm text-foreground/60">{title}</p>
          <h2 className="text-3xl font-bold tracking-tight text-foreground">
            {value}
          </h2>
          {previous !== 0 && (
            <p className="text-xs text-foreground/50">Previous: {previous}</p>
          )}
        </div>
      </div>
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-foreground/5 to-foreground/20" />
    </motion.div>
  );
};

const Page = () => {
  const [metrics, setMetrics] = useState({
    activeClients: 0,
    inactiveClients: 0,
    totalClients: 0,
    activeSubscriptions: 0,
    subscriptionBreakdown: {},
    totalRevenue: 0,
    turnoverRate: 0,
    userGrowth: 0,
    plansData: [],
    monthlyRevenue: [],
  });
  const [isLoading, setIsLoading] = useState(false);
  const [clientsData, setClientsData] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [activeTimeframe, setActiveTimeframe] = useState("1M");
  const [isOpen, setIsOpen] = useState(false); // Manage modal state

  const handleSettingModal = () => {
    setIsOpen(true);
  };

  // Generate monthly revenue data based on timeframe
  const generateMonthlyRevenue = (timeframe, clients, plans) => {
    const months = [];
    const now = new Date();
    let monthCount = 1; // Default for 1M

    if (timeframe === "3M") monthCount = 3;
    if (timeframe === "6M") monthCount = 6;
    if (timeframe === "1Y") monthCount = 12;

    for (let i = monthCount - 1; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthName = date.toLocaleString("default", { month: "short" });
      const year = date.getFullYear().toString().slice(-2);

      // Filter clients activated before or during this month
      const activeClients = clients.filter((client) => {
        const clientDate = new Date(client.activatedOn);
        return (
          clientDate <= new Date(date.getFullYear(), date.getMonth() + 1, 0)
        );
      });

      // Calculate revenue for this month
      const revenue = activeClients.reduce((sum, client) => {
        const plan = plans.find((p) => p._id === client.subscriptionPlan);
        if (plan) {
          // If annual plan, divide by 12 for monthly revenue
          return (
            sum +
            (client.terms === "ANNUAL"
              ? plan.subscriptionFee / 12
              : plan.subscriptionFee)
          );
        }
        return sum;
      }, 0);

      months.push({
        date: `${monthName} '${year}`,
        value: parseFloat(revenue.toFixed(2)),
      });
    }

    return months;
  };

  const helpdeskData = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get("/api/helpdesk/admin?employeeId=admin");
      generateReminders(response.data.data);
    } catch (error) {
      console.error("Error fetching helpdesk data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const generateReminders = (helpdeskData) => {
    const newReminders = [];

    // 1. First reminder: Check if any tickets were created today
    const today = new Date().toISOString().split("T")[0];
    const todaysTickets = helpdeskData.filter((ticket) => {
      const ticketDate = new Date(ticket.date).toISOString().split("T")[0];
      return ticketDate === today;
    });

    if (todaysTickets.length > 0) {
      newReminders.push({
        text: `${todaysTickets.length} new ticket(s) created today`,
        urgent: true,
      });
    } else {
      newReminders.push({
        text: "No new tickets today",
        urgent: false,
      });
    }

    // 2. Second reminder: Check for tickets open for more than 3 days
    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);

    const overdueTickets = helpdeskData.filter((ticket) => {
      const ticketDate = new Date(ticket.date);
      return (
        ticket.status === "open" &&
        ticketDate.getTime() < threeDaysAgo.getTime()
      );
    });

    if (overdueTickets.length > 0) {
      newReminders.push({
        text: `${overdueTickets.length} ticket(s) open for more than 3 days`,
        urgent: true,
      });
    }

    // 3. Third reminder: Check for high priority tickets
    const highPriorityTickets = helpdeskData.filter(
      (ticket) =>
        ticket.questions?.filter((ticket) => ticket.priority === "High")
          ?.length > 0 && ticket.status === "open"
    );

    if (highPriorityTickets.length > 0) {
      newReminders.push({
        text: `${highPriorityTickets.length} high priority ticket(s) need attention`,
        urgent: true,
      });
    }

    setReminders(newReminders);
  };

  useEffect(() => {
    helpdeskData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [clientsResponse, plansResponse] = await Promise.all([
        axios.get("/api/employers"),
        axios.get("/api/subscriptionPlanMaster"),
      ]);

      const clients = clientsResponse.data.data;
      const plans = plansResponse.data.data;

      setClientsData(clients);

      // Calculate metrics
      const active = clients.filter(
        (client) => client.status === "ACTIVE"
      ).length;
      const inactive = clients.filter(
        (client) => client.status === "INACTIVE"
      ).length;

      // Calculate revenue
      const revenue = clients.reduce((sum, client) => {
        const plan = plans.find((plan) => plan._id === client.subscriptionPlan);
        if (plan) {
          return (
            sum +
            (client.terms === "ANNUAL"
              ? plan.subscriptionFee
              : plan.subscriptionFee)
          );
        }
        return sum;
      }, 0);

      // Calculate subscription breakdown
      const subscriptions = plans.reduce((breakdown, plan) => {
        const count = clients.filter(
          (client) =>
            client.subscriptionPlan === plan._id && client.status === "ACTIVE"
        ).length;
        return { ...breakdown, [plan.planName]: count };
      }, {});

      // Calculate monthly revenue data
      const monthlyRevenue = generateMonthlyRevenue(
        activeTimeframe,
        clients,
        plans
      );

      // Calculate percentage change
      const percentageChange =
        monthlyRevenue.length > 1
          ? parseFloat(
              (
                ((monthlyRevenue[monthlyRevenue.length - 1].value -
                  monthlyRevenue[monthlyRevenue.length - 2].value) /
                  monthlyRevenue[monthlyRevenue.length - 2].value) *
                100
              ).toFixed(2)
            )
          : 0;

      setMetrics({
        activeClients: active,
        inactiveClients: inactive,
        totalClients: clients.length,
        activeSubscriptions: active,
        subscriptionBreakdown: subscriptions,
        totalRevenue: revenue.toFixed(2),
        turnoverRate: ((inactive / clients.length) * 100).toFixed(2),
        userGrowth: 10,
        plansData: plans,
        monthlyRevenue,
        percentageChange,
      });
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const refreshInterval = setInterval(fetchData, 300000); // Refresh every 5 minutes
    return () => clearInterval(refreshInterval);
  }, [activeTimeframe]); // Added activeTimeframe as dependency

  // Calculate points for the SVG path
  const maxValue = Math.max(
    ...metrics.monthlyRevenue.map((item) => item.value),
    1
  );
  const width = 100 / (metrics.monthlyRevenue.length - 1 || 1);
  const points = metrics.monthlyRevenue
    .map(
      (item, index) => `${index * width},${100 - (item.value / maxValue) * 80}`
    )
    .join(" ");

  return (
    <>
    <div className="min-h-screen bg-gray-50">
        <div className="max-w-8xl mx-auto">
          <Header heading="Dashboard" />

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-6"
          >
            {/* Left Column */}
            <div className="lg:col-span-2 space-y-6">
              {/* Revenue Card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white border border-gray-200 rounded-lg shadow-sm"
              >
                <div className="p-4 pb-2">
                  <div className="flex items-center gap-2">
                    <Wallet className="w-5 h-5 text-foreground" />
                    <h3 className="text-base font-semibold">Total Revenue</h3>
                  </div>
                </div>
                <div className="p-4">
                  <AnimatePresence>
                    {isLoading ? (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="flex justify-center items-center h-64"
                      >
                        <LoadingSpinner />
                      </motion.div>
                    ) : (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 }}
                      >
                        <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6 mb-6">
                          <div className="flex-col gap-3 sm:flex-row sm:gap-0 flex justify-between items-start mb-4">
                            <div>
                              <span className="text-3xl font-bold">
                                ${metrics.totalRevenue}
                              </span>
                            </div>
                            <div className="flex space-x-2">
                              {["1M", "3M", "6M", "1Y"].map((timeframe) => (
                                <button
                                  key={timeframe}
                                  className={`px-3 py-1.5 text-xs rounded-md ${
                                    activeTimeframe === timeframe
                                      ? "bg-gray-200"
                                      : "bg-gray-100"
                                  }`}
                                  onClick={() => setActiveTimeframe(timeframe)}
                                >
                                  {timeframe}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="flex items-center mb-4">
                            <span className="text-xs bg-green-100 text-green-600 px-2 py-1 rounded-full flex items-center">
                              +{metrics.percentageChange}%
                            </span>
                            <span className="text-xs text-foreground ml-2">
                              vs last period
                            </span>
                          </div>

                          <div className="flex items-center mb-6">
                            <div className="w-5 h-5 rounded-full bg-foreground flex items-center justify-center mr-2">
                              <div className="w-2 h-2 bg-white rounded-full"></div>
                            </div>
                            <span className="text-sm text-foreground">
                              Revenue: ${metrics.totalRevenue}
                            </span>
                          </div>

                          <div className="relative h-32 mb-4">
                            <svg
                              className="w-full h-full"
                              viewBox="0 0 100 100"
                              preserveAspectRatio="none"
                            >
                              <polyline
                                points={points}
                                fill="none"
                                stroke="#8B5CF6"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                              />
                              <rect
                                x="0"
                                y="0"
                                width="100"
                                height="100"
                                fill="url(#gradient)"
                                opacity="0.2"
                              />
                              <defs>
                                <linearGradient
                                  id="gradient"
                                  x1="0%"
                                  y1="0%"
                                  x2="0%"
                                  y2="100%"
                                >
                                  <stop
                                    offset="0%"
                                    stopColor="#8B5CF6"
                                    stopOpacity="0.6"
                                  />
                                  <stop
                                    offset="100%"
                                    stopColor="#8B5CF6"
                                    stopOpacity="0"
                                  />
                                </linearGradient>
                              </defs>
                            </svg>
                          </div>

                          <div
                            className="flex justify-between items-center pt-2 overflow-x-auto 
  [&::-webkit-scrollbar]:hidden 
  [-ms-overflow-style:none] 
  [scrollbar-width:none] 
  hover:[scrollbar-width:thin] hover:[&::-webkit-scrollbar-thumb]:bg-gray-300"
                          >
                            <div className="flex gap-1 xs:gap-2 sm:gap-3 px-2 xs:px-4 sm:px-0 min-w-max">
                              {metrics.monthlyRevenue.map((item) => (
                                <div
                                  key={item.date}
                                  className="text-center min-w-[50px] xs:min-w-[60px] sm:min-w-[75px] flex-shrink-0"
                                >
                                  <div className="text-xs sm:text-sm text-gray-500 whitespace-nowrap">
                                    {item.date}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>

                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.3 }}
                          className="w-full p-4 sm:p-6 bg-white border border-gray-200 rounded-lg shadow-sm"
                        >
                          <div className="flex justify-between items-center mb-4 sm:mb-6">
                            <h2 className="text-lg sm:text-xl font-semibold text-foreground">
                              Client History
                            </h2>
                          </div>

                          <div className="space-y-3 sm:space-y-4">
                            {clientsData
                              .slice(-5)
                              .reverse()
                              .map((client) => (
                                <motion.div
                                  key={client._id}
                                  initial={{ opacity: 0, x: -10 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{ delay: 0.1 }}
                                  className="flex items-center justify-between p-3 sm:p-4 hover:bg-gray-50 rounded-lg transition-colors"
                                >
                                  <div className="flex items-center gap-2 sm:gap-4 flex-1 min-w-0">
                                    <User2 className="h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0" />
                                    <div className="min-w-0">
                                      <p className="text-sm sm:text-base font-medium text-foreground truncate">
                                        {client.businessName}
                                      </p>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-2 ml-2">
                                    <p className="text-xs sm:text-sm text-foreground whitespace-nowrap">
                                      {new Date(
                                        client.activatedOn
                                      ).toLocaleDateString("en-GB")}
                                    </p>
                                  </div>
                                </motion.div>
                              ))}
                          </div>
                        </motion.div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            </div>

            {/* Right Column */}
            <div className="lg:col-span-1 space-y-6">
              {/* Client Metrics */}
              <AnimatePresence>
                {isLoading ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex justify-center items-center h-64"
                  >
                    {/* <LoadingSpinner /> */}
                  </motion.div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="space-y-6"
                  >
                    {/* Combined Clients Card */}
                    <EnhancedCard
                      value={
                        <div className="flex gap-6">
                          {/* Total Clients Section */}
                          <div className="flex-1 space-y-2">
                            <div className="flex items-center gap-2 text-sm text-foreground">
                              <Users className="h-7 w-7" />
                              <span>Total Clients</span>
                            </div>
                            <div className="text-3xl font-bold">
                              {metrics.totalClients}
                            </div>
                          </div>

                          {/* Vertical Divider */}
                          <div className="h-auto w-px bg-gray-200" />

                          {/* Active Clients Section */}
                          <div className="flex-1 space-y-2">
                            <div className="flex items-center gap-2 text-sm text-foreground">
                              <UserCheck className="h-7 w-7" />
                              <span>Active Clients</span>
                            </div>
                            <div className="text-3xl font-bold">
                              {metrics.activeClients}
                            </div>
                          </div>
                        </div>
                      }
                    />

                    {/* Subscription Plans Card */}
                    <EnhancedCard
                      value={
                        <div className="flex gap-6">
                          {/* Pro Plans Section */}
                          <div className="flex-1 space-y-2">
                            <div className="flex items-center gap-2 text-sm text-foreground">
                              <Navigation2 className="h-7 w-7" />
                              <span>
                                Pro <br /> Plans
                              </span>
                            </div>
                            <div className="text-3xl font-bold">
                              {Object.entries(metrics.subscriptionBreakdown)
                                .filter(([plan]) =>
                                  plan.toLowerCase().includes("pro")
                                )
                                .reduce(
                                  (sum, [, count]) => sum + count,
                                  0
                                )}{" "}
                            </div>
                          </div>

                          {/* Vertical Divider */}
                          <div className="h-auto w-px bg-gray-200" />

                          {/* Essential Plans Section */}
                          <div className="flex-1 space-y-2">
                            <div className="flex items-center gap-2 text-sm text-foreground">
                              <FileText className="h-7 w-7" />

                              <span>Essential Plans</span>
                            </div>
                            <div className="text-3xl font-bold">
                              {Object.entries(metrics.subscriptionBreakdown)
                                .filter(([plan]) =>
                                  plan.toLowerCase().includes("essential")
                                )
                                .reduce(
                                  (sum, [, count]) => sum + count,
                                  0
                                )}{" "}
                            </div>
                          </div>
                        </div>
                      }
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Quick Actions */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <Card className="bg-white border-gray-200">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base font-semibold">
                      Quick Actions
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 gap-3">
                      {[
                        {
                          icon: <CalendarCheck className="h-4 w-4" />,
                          text: "Subscription",
                          href: "/admin/subscription",
                        },
                        {
                          icon: <Users className="h-4 w-4" />,
                          text: "Clients",
                          href: "/admin/employers",
                        },
                        {
                          icon: <Headphones className="h-4 w-4" />,
                          text: "Help Desk",
                          href: "/admin/helpdesk",
                        },
                        {
                          icon: <Settings className="h-4 w-4" />,
                          text: "Settings",
                          href: "/admin/dashboard",
                        },
                      ].map((action, index) => (
                        <Link
                          key={index}
                          href={action.href}
                          passHref
                          legacyBehavior
                        >
                          <Button
                            onClick={
                              action.text === "Settings"
                                ? handleSettingModal
                                : null
                            }
                            variant="outline"
                            className="h-10 text-sm justify-start px-3 border-gray-200 w-full"
                          >
                            <span className="mr-2">{action.icon}</span>
                            {action.text}
                          </Button>
                        </Link>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Reminders */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="bg-white border border-gray-200 rounded-lg shadow-md p-4"
              >
                <div className="font-bold text-lg mb-2">Reminders</div>
                <div className="space-y-2">
                  {reminders.map((reminder, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.1 * index + 0.6 }}
                      className="flex items-start space-x-2"
                    >
                      <span className="h-5 w-5 bg-red-500 text-white text-xs flex items-center justify-center rounded-full">
                        <Bell size={12} fill="white" />
                      </span>
                      <div className="text-sm text-foreground">
                        {reminder.text}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>

      {isOpen && <SettingsModal isOpen={isOpen} setIsOpen={setIsOpen} />}
    </>
  );
};

export default Page;
