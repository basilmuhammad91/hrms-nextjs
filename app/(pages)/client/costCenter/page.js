
"use client"
import DataManagementPage from "@/components/Dynamic/DataManagement";
import { useState, useEffect} from "react";
import { useSession } from "next-auth/react";
import { FileText } from 'lucide-react';
import DynamicFormComponent from "@/components/Dynamic/DynamicFormComponent";
import axios from '@/lib/axiosInstance';

const DynamicComponent = ({ existingData, onClose }) => {

   const { data: session } = useSession();
    const employerId = session?.user?.username || "";
    const [parentCostCenter, setParentCostCenter] = useState([]);
  
  
    // Fetch departments
    useEffect(() => {
      if (employerId) {
        const fetchDepartment = async () => {
          try {
            const response = await axios.get(`/api/employees/parentCostCenter?employerId=${employerId}`);
            setParentCostCenter(response.data.data || []);
          } catch (error) {
            console.error("Error getting Department Data", error);
          }
        };
        fetchDepartment();
      }
    }, [employerId]);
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

    {
      name: 'parentId',
      label: 'Cost Center',
      displayKey: 'cost_center',  // This tells the component which property to use for display
      type: 'select',
      placeholder: 'Select Cost Center',
      options: parentCostCenter.map(pc => ({
        value: pc._id,
        label: pc.cost_center
      })),
      required: true
    },

  
   
  ];
  const handleSubmit = async (data, isEditing, editIndex) => {
    try {
      if (isEditing) {
        await axios.put(`/api/employees/costCenter/${data[editIndex]._id}`, data[editIndex]);
      } else {
        await axios.post('/api/employees/costCenter', { data });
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
      pageTitle="Cost Center"
      pageDescription="Manage and track employee types efficiently"
      addButtonText="Add Cost Center"
      apiEndpoint={`/api/employees/costCenter`}
      columns={columns}
      employerId={employerId}
      searchKeys={['cost_center', 'cost_center_description']}
      FormComponent={DynamicComponent}
    />
  );
};

export default Page;