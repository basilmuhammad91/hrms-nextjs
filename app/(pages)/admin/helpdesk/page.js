"use client"
import Helpdesk from '@/components/Helpdesk/Helpdesk'
import React, { useState } from 'react'
import Header from '@/components/Others/breadcumb'
import DataManagementPage from "@/components/Dynamic/DataManagement";
import HelpdeskDashboard from '@/components/Helpdesk/HelpdeskDashboard'
import { useSession } from 'next-auth/react';
import { format } from 'date-fns';



const Page = () => {
  const {data: session} = useSession();
  const [refreshDashboard, setRefreshDashboard] = useState(false);

  const employeeId = session?.user?.username;
  const IsAdmin = true
  const columns = [
    { key: 'complaintNumber', header: 'Ticket No' },
    {
      key: 'date',
      header: 'Date Recieved',
      cell: (item) => format(new Date(item.date), 'dd MMM yyyy')
    },
    {
      key: 'status',
      header: 'Status',
    }
  ];

  const handleStatusUpdate = () => {
    setRefreshDashboard((prev) => !prev);
  };

  return (
    <div>
      <Header heading="Help Desk" />
      <HelpdeskDashboard refreshDashboard={refreshDashboard} isAdmin={true} />


      <DataManagementPage
        pageTitle="Help Desk"
        pageDescription="Manage and track your tickets efficiently"
        addButtonText=""
        Helpdesk={true}
        apiEndpoint={"/api/helpdesk/admin"}
        columns={columns}
        employerId={employeeId}
        searchKeys={['complaintNumber', 'status']}
        FormComponent={Helpdesk}
        onStatusUpdate={handleStatusUpdate}







      />
    </div>
  )
}

export default Page;
