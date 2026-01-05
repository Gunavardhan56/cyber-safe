import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { ArrowLeft, FileText, Clock, AlertCircle } from 'lucide-react';
import { getComplaintStatusInfo } from '../utils/mockData';
import { complaintAPI } from '../utils/api';
import { toast } from 'sonner';

const PreviousComplaints = () => {
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);

  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        const result = await complaintAPI.getComplaints();
        if (result.success && result.data) {
          // Map backend status format to frontend format
          const mappedComplaints = result.data.map(complaint => ({
            id: complaint._id || complaint.id,
            complaintId: complaint.complaintId,
            category: complaint.category,
            status: mapBackendStatusToFrontend(complaint.status),
            submittedAt: complaint.createdAt,
            formData: complaint.formData || {},
            originalText: complaint.originalText || '',
          }));
          setComplaints(mappedComplaints.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt)));
        }
      } catch (error) {
        toast.error(error.message || 'Failed to load complaints');
        console.error('Error fetching complaints:', error);
      }
    };

    fetchComplaints();
  }, []);

  // Map backend status (UPPER_CASE) to frontend status (kebab-case)
  const mapBackendStatusToFrontend = (status) => {
    const statusMap = {
      'SUBMITTED': 'submitted',
      'UNDER_REVIEW': 'under-review',
      'CORRECTION_REQUIRED': 'correction-required',
      'IN_PROGRESS': 'in-progress',
      'ESCALATED': 'escalated',
      'CLOSED': 'closed',
    };
    return statusMap[status] || 'submitted';
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', { 
      day: 'numeric', 
      month: 'short', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (complaints.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
        <header className="bg-white border-b border-gray-200 shadow-sm">
          <div className="max-w-5xl mx-auto px-4 py-4">
            <Button
              variant="ghost"
              onClick={() => navigate('/dashboard')}
              className="text-gray-600 hover:text-blue-600"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </div>
        </header>

        <main className="max-w-5xl mx-auto px-4 py-12">
          <div className="text-center fade-in">
            <div className="inline-block bg-gray-100 rounded-3xl p-8 mb-6">
              <FileText className="w-16 h-16 text-gray-400 mx-auto" strokeWidth={1.5} />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">No Complaints Yet</h2>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              You haven't submitted any complaints yet. Start by creating a new complaint.
            </p>
            <Button
              onClick={() => navigate('/new-complaint')}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Create New Complaint
            </Button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-4">
          <Button
            variant="ghost"
            onClick={() => navigate('/dashboard')}
            className="text-gray-600 hover:text-blue-600"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="fade-in">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Your Complaints</h1>
            <p className="text-gray-600">Track the status of your submitted complaints</p>
          </div>

          <div className="space-y-4">
            {complaints.map((complaint) => {
              const statusInfo = getComplaintStatusInfo(complaint.status);
              return (
                <Card
                  key={complaint.id}
                  className="cursor-pointer hover:shadow-lg transition-all duration-300 border-2 hover:border-blue-200"
                  onClick={() => navigate(`/complaint/${complaint.id}`)}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <CardTitle className="text-xl">{complaint.category}</CardTitle>
                          <span className={`px-3 py-1 rounded-full text-xs font-medium border ${statusInfo.color}`}>
                            {complaint.status.replace('-', ' ').toUpperCase()}
                          </span>
                        </div>
                        <CardDescription className="flex items-center gap-4 text-sm">
                          <span className="flex items-center gap-1">
                            <FileText className="w-4 h-4" />
                            ID: {complaint.id}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {formatDate(complaint.submittedAt)}
                          </span>
                        </CardDescription>
                      </div>
                      {complaint.status === 'correction-required' && (
                        <AlertCircle className="w-5 h-5 text-orange-500" />
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 line-clamp-2">
                      {complaint.formData.description || 'No description provided'}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
};

export default PreviousComplaints;
