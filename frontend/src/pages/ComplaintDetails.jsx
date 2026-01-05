import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { ArrowLeft, Clock, Shield, AlertTriangle, CheckCircle2, Phone } from 'lucide-react';
import { getComplaintStatusInfo } from '../utils/mockData';
import { complaintAPI } from '../utils/api';
import { toast } from 'sonner';

const ComplaintDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [complaint, setComplaint] = useState(null);

  useEffect(() => {
    const fetchComplaint = async () => {
      try {
        const result = await complaintAPI.getComplaint(id);
        if (result.success && result.data) {
          const complaintData = result.data;
          
          // Get status history
          let history = [];
          try {
            const statusResult = await complaintAPI.getComplaintStatus(id);
            if (statusResult.success && statusResult.data.statusHistory) {
              history = statusResult.data.statusHistory.map(entry => ({
                status: mapBackendStatusToFrontend(entry.status),
                timestamp: entry.timestamp,
                message: entry.message || getStatusMessage(entry.status),
              }));
            }
          } catch (error) {
            console.error('Error fetching status history:', error);
          }

          // Map backend format to frontend format
          setComplaint({
            id: complaintData._id || complaintData.id,
            complaintId: complaintData.complaintId,
            category: complaintData.category,
            status: mapBackendStatusToFrontend(complaintData.status),
            submittedAt: complaintData.createdAt,
            formData: complaintData.formData || {},
            originalText: complaintData.originalText || '',
            history: history.length > 0 ? history : [
              {
                status: mapBackendStatusToFrontend(complaintData.status),
                timestamp: complaintData.createdAt,
                message: 'Complaint submitted successfully'
              }
            ],
          });
        }
      } catch (error) {
        toast.error(error.message || 'Failed to load complaint');
        console.error('Error fetching complaint:', error);
      }
    };

    fetchComplaint();
  }, [id]);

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

  const getStatusMessage = (status) => {
    const statusInfo = getComplaintStatusInfo(mapBackendStatusToFrontend(status));
    return statusInfo.message;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (!complaint) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
            <p className="text-gray-900 font-semibold mb-2">Complaint Not Found</p>
            <p className="text-gray-600 text-sm mb-4">The complaint you're looking for doesn't exist.</p>
            <Button onClick={() => navigate('/dashboard')} className="bg-blue-600 hover:bg-blue-700">
              Go to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const statusInfo = getComplaintStatusInfo(complaint.status);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-4">
          <Button
            variant="ghost"
            onClick={() => navigate('/complaints')}
            className="text-gray-600 hover:text-blue-600"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Complaints
          </Button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="fade-in space-y-6">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{complaint.category}</h1>
              <div className="flex items-center gap-4 text-gray-600">
                <span className="flex items-center gap-2">
                  <Shield className="w-4 h-4" />
                  ID: {complaint.id}
                </span>
                <span className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  {formatDate(complaint.submittedAt)}
                </span>
              </div>
            </div>
            <span className={`px-4 py-2 rounded-full text-sm font-medium border ${statusInfo.color}`}>
              {complaint.status.replace('-', ' ').toUpperCase()}
            </span>
          </div>

          {/* Status Card */}
          <Card className={`border-2 ${statusInfo.color.split(' ')[0].replace('bg-', 'border-')}`}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5" />
                Current Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700">{statusInfo.message}</p>
            </CardContent>
          </Card>

          {/* Emotional Support */}
          {complaint.status === 'submitted' && (
            <Card className="border-green-200 bg-gradient-to-br from-green-50 to-white">
              <CardHeader>
                <CardTitle className="text-green-900">You've taken the right step</CardTitle>
                <CardDescription>
                  Important reminders for your safety
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-green-500 mt-2"></div>
                  <p className="text-gray-700">Avoid any further transactions related to this incident</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-green-500 mt-2"></div>
                  <p className="text-gray-700">Do not share additional personal information if contacted again</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-green-500 mt-2"></div>
                  <p className="text-gray-700">Keep all evidence (messages, screenshots, emails) safely</p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Complaint Details */}
          <Card>
            <CardHeader>
              <CardTitle>Complaint Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                {Object.entries(complaint.formData).map(([key, value]) => {
                  if (!value || key === 'description') return null;
                  return (
                    <div key={key} className="border-b pb-3">
                      <p className="text-sm text-gray-500 mb-1 capitalize">
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                      </p>
                      <p className="text-gray-900 font-medium break-words">{value}</p>
                    </div>
                  );
                })}
              </div>

              {complaint.formData.description && (
                <div className="mt-6 pt-6 border-t">
                  <p className="text-sm text-gray-500 mb-2">Full Description</p>
                  <p className="text-gray-900 whitespace-pre-wrap">{complaint.formData.description}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Status History */}
          <Card>
            <CardHeader>
              <CardTitle>Status Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {complaint.history.map((entry, index) => (
                  <div key={index} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className={`w-3 h-3 rounded-full ${
                        index === 0 ? 'bg-blue-500' : 'bg-gray-300'
                      }`}></div>
                      {index !== complaint.history.length - 1 && (
                        <div className="w-0.5 h-full bg-gray-200 mt-2"></div>
                      )}
                    </div>
                    <div className="flex-1 pb-6">
                      <p className="font-medium text-gray-900 capitalize">
                        {entry.status.replace('-', ' ')}
                      </p>
                      <p className="text-sm text-gray-600 mt-1">{entry.message}</p>
                      <p className="text-xs text-gray-500 mt-2">{formatDate(entry.timestamp)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Help Section */}
          <div className="flex gap-4">
            <Button
              onClick={() => navigate('/support')}
              variant="outline"
              className="flex-1"
            >
              Get Help & Support
            </Button>
            <Button
              onClick={() => window.open('tel:1930', '_blank')}
              variant="outline"
              className="flex-1 border-amber-300 text-amber-900 hover:bg-amber-50"
            >
              <Phone className="w-4 h-4 mr-2" />
              Call 1930
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ComplaintDetails;
