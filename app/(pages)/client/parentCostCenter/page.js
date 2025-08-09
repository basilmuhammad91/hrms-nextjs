
"use client"
import DataManagementPage from "@/components/Dynamic/DataManagement";
import { useSession } from "next-auth/react";
import { FileText } from 'lucide-react';
import DynamicFormComponent from "@/components/Dynamic/DynamicFormComponent";
import axios from '@/lib/axiosInstance';

const DynamicComponent = ({ existingData, onClose }) => { 

  const fields = [

    {
      name: 'code',
      label: 'Code',
      placeholder: 'Enter Code',
      icon: FileText,
      required: true
    },
    
    {
      name: 'cost_center',
      label: 'Cost Center',
      placeholder: 'Enter cost center',
      icon: FileText,
      required: true
    },
    
  
    {
      name: 'cost_center_description',
      label: 'Description',
      placeholder: 'Enter description',
      icon: FileText,
      required: true
    },


   
  ];
  const handleSubmit = async (data, isEditing, editIndex) => {
    try {
      if (isEditing) {
        await axios.put(`/api/employees/parentCostCenter${data[editIndex]._id}`, data[editIndex]);
      } else {
        await axios.post('/api/employees/parentCostCenter', { data });
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };
  return (
    <DynamicFormComponent
      title="Cost Center"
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
    { key: 'cost_center', header: 'Cost Center' },
    { key: 'cost_center_description', header: 'Description' },
  ];

  return (
    <DataManagementPage
      pageTitle="Parent Cost Center"
      pageDescription="Manage and track Cost center efficiently"
      addButtonText="Add Parent Cost Center"
      apiEndpoint={`/api/employees/parentCostCenter`}
      columns={columns}
      employerId={employerId}
      searchKeys={['cost_center', 'cost_center_description']}
      FormComponent={DynamicComponent}
    />
  );
};

export default Page;