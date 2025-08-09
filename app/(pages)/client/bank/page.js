"use client"
import DataManagementPage from "@/components/Dynamic/DataManagement";
import { useSession } from "next-auth/react";
import { DollarSign, FileText, Percent } from 'lucide-react';
import DynamicFormComponent from "@/components/Dynamic/DynamicFormComponent";
import axios from '@/lib/axiosInstance';

const DynamicComponent = ({ existingData, onClose }) => {
  const fields = [
    {
      name: 'bank',
      label: 'Bank Name',
      placeholder: 'Enter Bank name',
      icon: DollarSign,
      required: true
    },
    {
      name: 'bank_description',
      label: 'Description',
      placeholder: 'Enter description',
      icon: FileText,
      required: true
    }
  ];

  const handleSubmit = async (data, isEditing, editIndex) => {
    try {
      if (isEditing) {
        await axios.put(`/api/employees/bank/${data[editIndex]._id}`, data[editIndex]);
      } else {
        await axios.post('/api/employees/bank', { data });
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };
  return (
    <DynamicFormComponent
      title="Bank Details"
      fields={fields}
      existingData={existingData}
      onSubmit={handleSubmit}
      onClose={onClose}
      allowMultiple={true}
    />
  );
};
  

// AllowancesPage.js
const Page = () => {

  const {data:session} = useSession();
  const employerId = session?.user?.username;

  const columns = [
    { key: 'bank', header: 'Bank' },
    { key: 'bank_description', header: 'Description' },
  ];

  return (
    <DataManagementPage
      pageTitle="Bank Details"
      pageDescription="Manage your bank details efficiently"
      addButtonText="Add Bank"
      apiEndpoint={`/api/employees/bank`}
      columns={columns}
      employerId={employerId}
      searchKeys={['bank', 'bank_description']}
      FormComponent={DynamicComponent}
    />
  );
};

export default Page;