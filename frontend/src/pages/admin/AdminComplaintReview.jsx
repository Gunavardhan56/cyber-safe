import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { ArrowLeft, AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { validateComplaintData } from '../../utils/mockData';

const AdminComplaintReview = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [complaint, setComplaint] = useState(null);
  const [validationFlags, setValidationFlags] = useState([]);
  const [selectedAction, setSelectedAction] = useState(null);
  const [correctionReasons, setCorrectionReasons] = useState([]);
  const [closeReason, setCloseReason] = useState('');

  useEffect(() => {
    const complaints = JSON.parse(localStorage.getItem('cybersafe_complaints') || '[]');
    const found = complaints.find(c => c.id === id);
    if (found) {
      setComplaint(found);
      const flags = validateComplaintData(found);
      setValidationFlags(flags);
    }
  }, [id]);

  const handleActionSubmit = () => {
    if (!selectedAction) {
      toast.error('Please select an action');
      return;
    }

    if (selectedAction === 'correction' && correctionReasons.length === 0) {
      toast.error('Please select at least one correction reason');
      return;
    }

    if (selectedAction === 'close' && !closeReason) {
      toast.error('Please select a close reason');
      return;
    }

    const complaints = JSON.parse(localStorage.getItem('cybersafe_complaints') || '[]');
    const index = complaints.findIndex(c => c.id === id);
    
    if (index !== -1) {
      let newStatus = '';
      let message = '';

      if (selectedAction === 'progress') {
        newStatus = 'in-progress';
        message = 'Your complaint details have been reviewed and found consistent. The case is now in progress.';
      } else if (selectedAction === 'correction') {
        newStatus = 'correction-required';
        message = 'Some details provided need correction. Please review the highlighted fields and resubmit.';
        complaints[index].correctionReasons = correctionReasons;
      } else if (selectedAction === 'close') {
        newStatus = 'closed';
        message = 'We could not verify the transaction details after multiple attempts. This complaint has been closed.';
        complaints[index].closeReason = closeReason;
      }

      complaints[index].status = newStatus;
      complaints[index].updatedAt = new Date().toISOString();
      complaints[index].history = complaints[index].history || [];
      complaints[index].history.unshift({
        status: newStatus,
        timestamp: new Date().toISOString(),
        message: message,
        actionBy: 'admin'
      });

      localStorage.setItem('cybersafe_complaints', JSON.stringify(complaints));
      toast.success('Complaint status updated successfully');
      navigate('/admin/dashboard');
    }
  };

  if (!complaint) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
            <p className="text-gray-900 font-semibold mb-2">Complaint Not Found</p>
            <Button onClick={() => navigate('/admin/dashboard')} className="bg-slate-900 hover:bg-slate-800">
              Back to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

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

  const correctionOptions = [
    'Invalid UPI ID format',
    'Invalid Transaction ID',
    'Amount mismatch or missing',
    'IFSC code format error',
    'Missing required details',
    'Date/Time inconsistency'
  ];

  const closeReasons = [
    'Repeated inconsistent data',
    'Invalid transaction reference',
    'Unable to verify details'
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <Button
            variant="ghost"
            onClick={() => navigate('/admin/dashboard')}
            className="text-gray-600 hover:text-slate-900"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="space-y-6">
          {/* A. BASIC DETAILS */}
          <Card>
            <CardHeader>
              <CardTitle>Basic Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-4 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Complaint ID</p>
                  <p className="font-semibold text-gray-900">{complaint.id}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Category</p>
                  <p className="font-medium text-gray-900">{complaint.category}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Submitted</p>
                  <p className="text-sm text-gray-900">{formatDate(complaint.submittedAt)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Current Status</p>
                  <p className="font-medium text-gray-900 capitalize">
                    {complaint.status.replace('-', ' ')}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* B. USER SUBMITTED DATA (READ-ONLY) */}
          <Card>
            <CardHeader>
              <CardTitle>User Submitted Data (Read-Only)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                {Object.entries(complaint.formData).map(([key, value]) => {
                  if (!value) return null;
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
            </CardContent>
          </Card>

          {/* C. SYSTEM VALIDATION FLAGS */}
          <Card className="border-2 border-blue-200">
            <CardHeader>
              <CardTitle className="text-blue-900">System Validation Flags</CardTitle>
            </CardHeader>
            <CardContent>
              {validationFlags.length === 0 ? (
                <div className="flex items-center gap-3 text-green-700">
                  <CheckCircle2 className="w-5 h-5" />
                  <p>All validations passed. No issues detected.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {validationFlags.map((flag, index) => (
                    <div key={index} className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-lg p-3">
                      <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-amber-900">{flag.field}</p>
                        <p className="text-sm text-amber-800">{flag.issue}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* D. ADMIN ACTION PANEL */}
          <Card className="border-2 border-slate-300">
            <CardHeader>
              <CardTitle>Admin Action Panel</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Action Options */}
              <div className="space-y-4">
                {/* Option 1: Mark as In Progress */}
                <div
                  className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                    selectedAction === 'progress'
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-200 hover:border-green-300'
                  }`}
                  onClick={() => setSelectedAction('progress')}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      checked={selectedAction === 'progress'}
                      onChange={() => setSelectedAction('progress')}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900 flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5 text-green-600" />
                        Mark as "In Progress"
                      </p>
                      <p className="text-sm text-gray-600 mt-2 italic">
                        Predefined message: "Your complaint details have been reviewed and found consistent. The case is now in progress."
                      </p>
                    </div>
                  </div>
                </div>

                {/* Option 2: Request Correction */}
                <div
                  className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                    selectedAction === 'correction'
                      ? 'border-orange-500 bg-orange-50'
                      : 'border-gray-200 hover:border-orange-300'
                  }`}
                  onClick={() => setSelectedAction('correction')}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      checked={selectedAction === 'correction'}
                      onChange={() => setSelectedAction('correction')}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900 flex items-center gap-2">
                        <AlertTriangle className="w-5 h-5 text-orange-600" />
                        Request Correction
                      </p>
                      <p className="text-sm text-gray-600 mt-2 italic">
                        Predefined message: "Some details provided need correction. Please review the highlighted fields and resubmit."
                      </p>
                      {selectedAction === 'correction' && (
                        <div className="mt-4 space-y-2">
                          <p className="text-sm font-medium text-gray-700">Select issues:</p>
                          {correctionOptions.map(option => (
                            <label key={option} className="flex items-center gap-2 text-sm">
                              <input
                                type="checkbox"
                                checked={correctionReasons.includes(option)}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setCorrectionReasons([...correctionReasons, option]);
                                  } else {
                                    setCorrectionReasons(correctionReasons.filter(r => r !== option));
                                  }
                                }}
                                className="rounded"
                              />
                              <span>{option}</span>
                            </label>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Option 3: Close Complaint */}
                <div
                  className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                    selectedAction === 'close'
                      ? 'border-red-500 bg-red-50'
                      : 'border-gray-200 hover:border-red-300'
                  }`}
                  onClick={() => setSelectedAction('close')}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      checked={selectedAction === 'close'}
                      onChange={() => setSelectedAction('close')}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900 flex items-center gap-2">
                        <XCircle className="w-5 h-5 text-red-600" />
                        Close Complaint
                      </p>
                      <p className="text-sm text-gray-600 mt-2 italic">
                        Predefined message: "We could not verify the transaction details after multiple attempts. This complaint has been closed."
                      </p>
                      {selectedAction === 'close' && (
                        <div className="mt-4">
                          <p className="text-sm font-medium text-gray-700 mb-2">Select reason:</p>
                          <select
                            value={closeReason}
                            onChange={(e) => setCloseReason(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                          >
                            <option value="">Choose a reason...</option>
                            {closeReasons.map(reason => (
                              <option key={reason} value={reason}>{reason}</option>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-4 border-t">
                <Button
                  onClick={handleActionSubmit}
                  disabled={!selectedAction}
                  className="w-full bg-slate-900 hover:bg-slate-800 disabled:opacity-50"
                >
                  Submit Action
                </Button>
                <p className="text-xs text-center text-gray-500 mt-2">
                  This action will update the complaint status and notify the user
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default AdminComplaintReview;
