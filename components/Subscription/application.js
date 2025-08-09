import { useState, useEffect } from 'react';
import axios from 'axios';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { X, Plus } from 'lucide-react';

const Applications = ({ existingApplication = null, onClose }) => {
  const [applications, setApplications] = useState([{ 
    applicationName: '', 
    details: '',
    pages: [] 
  }]);
  const [isEditing, setIsEditing] = useState(false);
  const [editIndex, setEditIndex] = useState(null);
  const [newPage, setNewPage] = useState('');

  // Prepopulate form if editing
  useEffect(() => {
    if (existingApplication) {
      // Ensure pages exists as an array
      const appWithPages = {
        ...existingApplication,
        pages: existingApplication.pages || []
      };
      setApplications([appWithPages]);
      setIsEditing(true);
      setEditIndex(0);
    }
  }, [existingApplication]);

  const handleApplicationChange = (index, field, value) => {
    const updatedApplications = [...applications];
    updatedApplications[index][field] = value;
    setApplications(updatedApplications);
  };

  const addApplication = () => {
    setApplications([...applications, { applicationName: '', details: '', pages: [] }]);
  };

  const removeApplication = (index) => {
    const updatedApplications = [...applications];
    updatedApplications.splice(index, 1);
    setApplications(updatedApplications);
  };

  const addPage = (index) => {
    if (!newPage.trim()) return;
    
    const updatedApplications = [...applications];
    if (!updatedApplications[index].pages) {
      updatedApplications[index].pages = [];
    }
    
    updatedApplications[index].pages.push(newPage);
    setApplications(updatedApplications);
    setNewPage('');
  };

  const removePage = (appIndex, pageIndex) => {
    const updatedApplications = [...applications];
    updatedApplications[appIndex].pages.splice(pageIndex, 1);
    setApplications(updatedApplications);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditing && editIndex !== null) {
        // Edit existing application
        const appResponse = await axios.put(`/api/applications/${applications[editIndex]._id}`, applications[editIndex]);
        console.log('Application updated:', appResponse.data);
      } else {
        // Create new applications
        const appResponse = await axios.post('/api/applications', { applications });
        console.log('Applications created:', appResponse.data);
      }
      if (onClose) onClose();
    } catch (error) {
      console.error('Error submitting applications:', error);
    }
  };

  return (
    <div className="p-4">
      <h2 className="text-2xl mb-4">{isEditing ? 'Edit Application' : 'Create Applications'}</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        {applications.map((app, index) => (
          <div key={index} className="space-y-2 border-b pb-4">
            <div>
              <label className="block text-sm font-medium mb-1">Application Name</label>
              <Input
                type="text"
                value={app.applicationName}
                onChange={(e) => handleApplicationChange(index, 'applicationName', e.target.value)}
                placeholder="Application Name"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Details</label>
              <Input
                type="text"
                value={app.details}
                onChange={(e) => handleApplicationChange(index, 'details', e.target.value)}
                placeholder="Details"
                required
              />
            </div>
            
            {/* Pages Section */}
            <div className="mt-4">
              <label className="block text-sm font-medium mb-1">Pages</label>
              <div className="mb-2">
                {app.pages && app.pages.length > 0 ? (
                  <div className="space-y-2">
                    {app.pages.map((page, pageIndex) => (
                      <div key={pageIndex} className="flex items-center">
                        <span className="flex-grow bg-gray-100 rounded px-3 py-2">{page}</span>
                        <Button 
                          type="button"
                          onClick={() => removePage(index, pageIndex)} 
                          variant="ghost" 
                          size="sm"
                          className="ml-2 text-red-500"
                        >
                          <X size={16} />
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">No pages added</p>
                )}
              </div>
              
              <div className="flex mt-2">
                <Input
                  type="text"
                  value={newPage}
                  onChange={(e) => setNewPage(e.target.value)}
                  placeholder="Add page path (e.g. /dashboard)"
                  className="mr-2"
                />
                <Button 
                  type="button" 
                  onClick={() => addPage(index)}
                  size="sm"
                  className="bg-green-500 hover:bg-green-600"
                >
                  <Plus size={16} />
                </Button>
              </div>
            </div>
            
            <div className="flex justify-between items-center mt-4">
              {index > 0 && !isEditing && (
                <Button 
                  type="button"
                  onClick={() => removeApplication(index)} 
                  className="bg-red-500 hover:bg-red-600"
                >
                  Remove
                </Button>
              )}
              {isEditing && editIndex === index && (
                <Button type="submit" className="bg-blue-500 hover:bg-blue-600">
                  Update Application
                </Button>
              )}
            </div>
          </div>
        ))}
        {!isEditing && (
          <div className="flex space-x-4">
            <Button 
              type="button"
              onClick={addApplication} 
              className="bg-gray-200 text-gray-800 hover:bg-gray-300"
            >
              Add Another Application
            </Button>
            <Button type="submit" className="bg-blue-500 hover:bg-blue-600">
              Create Applications
            </Button>
          </div>
        )}
      </form>
    </div>
  );
};

export default Applications;