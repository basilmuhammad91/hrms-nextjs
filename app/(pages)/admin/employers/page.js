// pages/employers.js
"use client";
import EmployerTable from '@/components/Employer/EmployerTable';
import Header from "@/components/Others/breadcumb";

const Employers = () => {

  return (
    <>
      <Header heading="Clients" />
      <div className="min-h-screen bg-background">
        <EmployerTable />
      </div>
    </>

  );
};

export default Employers;
