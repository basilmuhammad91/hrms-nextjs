"use client";

import axios from "@/lib/axiosInstance";
import logo from '@/public/logo.png';
import { motion } from "framer-motion";
import {
  BriefcaseBusiness,
  BriefcaseConveyorBelt,
  Building,
  CheckCircle,
  CircleDollarSign,
  CircleHelp,
  Clipboard,
  Contact,
  DollarSignIcon,
  LayoutDashboard,
  Locate,
  LucideUmbrella,
  MinusCircleIcon,
  PieChart,
  Send,
  Settings2,
  UserCheck2Icon,
  Users
} from "lucide-react";
import { useSession } from "next-auth/react";
import * as React from "react";
import { useState } from "react";

import { NavMain } from "@/components/Sidebar/nav-main";
import { NavUser } from "@/components/Sidebar/nav-user";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import Image from "next/image";

const data = {
  user: {
     name: "Ebizz Solutions",
     email: "dumo.com",
     avatar: logo,
  },
  navMain: [
    {
      title: "Dashboard",
      url: "/admin/dashboard",
      icon: LayoutDashboard,
      isActive: true,
    },
    {
      title: "Subscription",
      url: "/admin/subscription",
      icon: CircleDollarSign,
      isActive: true,
    },
    // {
    //   title: "Applications",
    //   url: "/admin/application",
    //   icon: AppWindowMac,
    //   isActive: true,
    // },
    {
      title: "Clients",
      url: "/admin/employers",
      icon: Users,
      isActive: true,
    },
    // {
    //   title: "Reports",
    //   url: "#",
    //   icon: PieChart,
    //   isActive: true,
    // },
    {
      title: "Help Desk",
      url: "/admin/helpdesk",
      icon: CircleHelp,
      isActive: true,
    },
    {
      title: "Settings",
      url: "/admin/setting",
      icon: Settings2,
      isActive: true,
      onClick: true,
    },

    // {
    //       title: "Chart Of Accounts",
    //       url: "",
    //       icon: "",
    //     },
    //     {
    //       title: "Transaction",
    //       url: "",
    //       icon: "",
    //       isActive: true,
    //       items:[
    //         {
    //           title: "Payements",
    //           url: "",
    //           icon: "",
    //         },
    //         {
    //           title: "Collections",
    //           url: "",
    //           icon: "",
    //         },
    //         {
    //           title: "Adjustments",
    //           url: "",
    //           icon: "",
    //         },
    //       ]
    //     },

    //     {
    //       title: "Ledger",
    //       url: "",
    //       icon: "",
    //       items:[
    //         {
    //           title: "Payables",
    //           url: "",
    //           icon: "",
    //         },{
    //           title: "Receivables ",
    //           url: "",
    //           icon: "",
    //         },{
    //           title: "Operations ",
    //           url: "",
    //           icon: "",
    //         },{
    //           title: "Admin Expenses",
    //           url: "",
    //           icon: "",
    //         },
    //         {
    //           title: "Revenue",
    //           url: "",
    //           icon: "",
    //         },

    //       ]
    //     },

    //     {
    //       title: "Trail Balance",
    //       url: "",
    //       icon: "",
    //     },
    //     {
    //       title: "Financial Statement",
    //       url: "",
    //       icon: "",
    //       items:[
    //         {
    //           title: "Profitability",
    //           url: "",
    //           icon: "",
    //         },{
    //           title: "Balance Sheet",
    //           url: "",
    //           icon: "",
    //         },{
    //           title: "Funds Flow",
    //           url: "",
    //           icon: "",
    //         },{
    //           title: "Analysis",
    //           url: "",
    //           icon: "",
    //         },
    //       ]
    //     },
  ],
  navEmployee: [
    {
      title: "Dashboard",
      url: "/client/dashboard",
      icon: LayoutDashboard,
      isActive: true,
    },
    {
      title: "Employee",
      url: "/client/employee",
      icon: Users,
      isActive: true,
    },
    {
      title: "Time Entry",
      url: "/client/attendance",
      icon: Clipboard,
      isActive: true,
    },
     {
      title: "Employee Requests",
      url: "/client/request", // Link to the approval page
      icon: BriefcaseBusiness, // Example icon, can be customized
      isActive: true,
    },
    {
      title: "Time Approvals",
      url: "/client/approvals", // Link to the approval page
      icon: BriefcaseBusiness, // Example icon, can be customized
      isActive: true,
    },
    {
      title: "Leave Approvals",
      url: "/client/requestApproval", // Link to the approval page
      icon: BriefcaseBusiness, // Example icon, can be customized
      isActive: true,
    },
    {
      title: "Run Payroll",
      url: "/client/payroll/employeePayroll",
      icon: LucideUmbrella,
      isActive: true,
    },
    {
      title: "Reports",
      url: "/client/reports",
      icon: PieChart,
      isActive: true,
    },
    {
      title: "Help Desk",
      url: "/client/helpdesk",
      icon: CircleHelp,
      isActive: true,
    },
    {
      title: "Payroll Operations",
      url: "#",
      icon: Users,
      isActive: false,
      items: [
        {
          title: "Work Location",
          url: "/client/location",
          icon: Locate,
          isActive: true,
        },
        {
          title: "Department",
          url: "/client/department",
          icon: Building,
          isActive: true,
        },
        {
          title: "Cost Center",
          url: "/client/costCenter",
          icon: PieChart,
          isActive: true,
        },

        {
          title: "Parent Cost Center",
          url: "/client/parentCostCenter",
          icon: PieChart,
          isActive: true,
        },
        {
          title: "Employee Type",
          url: "/client/employeeType",
          icon: UserCheck2Icon,
          isActive: true,
        },

        {
          title: "Bank",
          url: "/client/bank",
          icon: UserCheck2Icon,
          isActive: true,
        },

        {
          title: "Manager",
          url: "/client/manager",
          icon: BriefcaseConveyorBelt,
          isActive: true,
        },
        {
          title: "Job Title",
          url: "/client/jobTitle",
          icon: BriefcaseBusiness,
          isActive: true,
        },
        {
          title: "Allowances",
          url: "/client/allowance",
          icon: DollarSignIcon,
          isActive: true,
        },
        {
          title: "Deductions",
          url: "/client/deduction",
          icon: MinusCircleIcon,
          isActive: true,
        },

        {
          title: "Leaves",
          url: "/client/leave",
          icon: LucideUmbrella,
          isActive: true,
        },

        {
          title: "Payroll Cycle",
          url: "/client/payrollProcess",
        },
        // {
        //   title: "Payroll Compensation",
        //   url: "/client/payroll",
        // },
      ],
    },

    {
      title: "Settings",
      url: "/client/setting", // Set to "#" since the modal will open without navigating
      icon: Settings2,
      isActive: true,
      onClick: true,
    },
  ],
  navUserEmployee: [
    {
      title: "Dashboard",
      url: "/employee/dashboard",
      icon: LayoutDashboard,
      isActive: true,
    },
    {
      title: "Profile",
      url: "/employee/profile",
      icon: Contact,
      isActive: true,
    },
    {
      title: "Attendances",
      url: "/employee/attendances",
      icon: Clipboard,
      isActive: true,
    },
    {
      title: "Request",
      url: "/employee/request",
      icon: Send,
      isActive: true,
    },
    
    {
      title: "Payslip",
      url: "/employee/payslips",
      icon: DollarSignIcon,
      isActive: true,
    },
    {
      title: "Help Desk",
      url: "/employee/helpdesk",
      icon: CircleHelp,
      isActive: true,
    },
    {
      title: "Settings",
      url: "/employee/setting",
      icon: Settings2,
      isActive: true,
      onClick: true,
    },
  ],
};

export function AppSidebar({ userType = "client", ...props }) {
  const { data: session } = useSession();
  const isManager = session?.user?.isManager;
  const username = session?.user?.username;

  const [userData, setUserData] = useState("");
  // Determine the navigation data based on the user type
  let navData = null;
  if (userType === "client") {
    navData = data.navMain;
  } else if (userType === "employee") {
    navData = data.navEmployee;
  } else if (userType === "userEmployee") {
    navData = data.navUserEmployee;
  }

  React.useEffect(() => {
    async function fetchUserData() {
      try {
        const api = username?.startsWith("CLIENT")
          ? `/api/employers/${username}`
          : username?.startsWith("00")
          ? `/api/employees/${username}`
          : "admin";

        if (api === "admin") {
          setUserData({name:"Admin", email:"dumo.com"});
          console.log(userData);
        } else {
          const res = await axios.get(api);
          const data = res.data?.data;
          if (data && username?.startsWith("CLIENT")) {
            setUserData({

              name: data[0]?.businessName,
              email: data[0]?.email,
            });
            console.log(userData);
          } else {
            setUserData({
              name: res.data?.data,
              email: res.data?.emailAddress,
            });
            console.log(userData);
          }
        }
      } catch (err) {
        console.error("Failed to fetch user data:", err);
      }
    }

    if (username) {
      fetchUserData();
    }
  }, [username]);

  React.useEffect(() => {}, [userType]);
  // Conditionally add "Approvals" menu for managers in the "userEmployee" menu
  if (isManager && userType === "userEmployee") {
    navData = [
      ...data.navUserEmployee, // Existing items
      {
        title: "Requests Approvals",
        url: "/employee/requestApproval", // Link to the approval page
        icon: CheckCircle, // Example icon, can be customized
        isActive: true,
      },
      {
        title: "Time Approvals",
        url: "/employee/approvals", // Link to the approval page
        icon: BriefcaseBusiness, // Example icon, can be customized
        isActive: true,
      },
    ];
  }

  return (
    <Sidebar variant="inset" {...props}>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {" "}
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" asChild className="">
                <div>
                  <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary-foreground">
                    <Image
                      src={logo}
                      alt="Logo"
                      width={32}
                      height={32}
                      className="rounded-lg object-contain"
                    />
                  </div>
                  <div className="grid flex-1 text-left text-sm leading-tight bar-group">
                    <span className="truncate font-semibold text-foregound bar-group-hover:text-foregound">
                      Dumo
                    </span>
                    <span className="truncate text-xs text-foregound bar-group-hover:text-background">
                      Payroll Software
                    </span>
                  </div>
                </div>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
      </motion.div>

      <SidebarContent>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <NavMain items={navData} />
        </motion.div>
      </SidebarContent>
      <SidebarFooter>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.4 }}
        >
          <NavUser user={data.user} name={userData} />
        </motion.div>
      </SidebarFooter>
    </Sidebar>
  );
}
