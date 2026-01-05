import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { FilePlus, FileText, Shield, LogOut, HelpCircle, Phone } from 'lucide-react';
import { useState, useEffect } from 'react';
import { getUser } from '../utils/api';

const Dashboard = () => {
  const navigate = useNavigate();
  const [userName, setUserName] = useState('');

  useEffect(() => {
    const user = getUser();
    setUserName(user.name || user.phoneNumber || user.email || 'User');
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('cybersafe_user');
    localStorage.removeItem('cybersafe_complaints'); // Clear any old localStorage data
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-100 rounded-xl p-2">
              <Shield className="w-6 h-6 text-blue-600" strokeWidth={1.5} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">CyberSafe Bridge</h1>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/support')}
              className="text-gray-600 hover:text-blue-600"
            >
              <HelpCircle className="w-4 h-4 mr-2" />
              Help
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="text-gray-600 hover:text-red-600"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="fade-in">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome, {userName}</h2>
            <p className="text-gray-600">How can we help you today?</p>
          </div>

          {/* Main Actions */}
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <Card
              className="cursor-pointer hover:shadow-xl transition-all duration-300 border-2 border-transparent hover:border-blue-200 bg-gradient-to-br from-white to-blue-50"
              onClick={() => navigate('/new-complaint')}
            >
              <CardHeader>
                <div className="bg-blue-600 w-14 h-14 rounded-xl flex items-center justify-center mb-4 shadow-lg">
                  <FilePlus className="w-7 h-7 text-white" strokeWidth={2} />
                </div>
                <CardTitle className="text-2xl">New Complaint</CardTitle>
                <CardDescription className="text-base">
                  Report a cyber incident and get immediate support
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full bg-blue-600 hover:bg-blue-700">
                  Start Report
                </Button>
              </CardContent>
            </Card>

            <Card
              className="cursor-pointer hover:shadow-xl transition-all duration-300 border-2 border-transparent hover:border-green-200 bg-gradient-to-br from-white to-green-50"
              onClick={() => navigate('/complaints')}
            >
              <CardHeader>
                <div className="bg-green-600 w-14 h-14 rounded-xl flex items-center justify-center mb-4 shadow-lg">
                  <FileText className="w-7 h-7 text-white" strokeWidth={2} />
                </div>
                <CardTitle className="text-2xl">Previous Complaints</CardTitle>
                <CardDescription className="text-base">
                  View and track your submitted complaints
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full bg-green-600 hover:bg-green-700">
                  View History
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Emergency Contact */}
          <Card className="border-amber-200 bg-gradient-to-br from-amber-50 to-white">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-amber-900">
                <Phone className="w-5 h-5" />
                Need Immediate Help?
              </CardTitle>
              <CardDescription>
                For urgent assistance, contact the official cyber crime helpline
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                variant="outline"
                className="w-full border-amber-300 text-amber-900 hover:bg-amber-100"
                onClick={() => window.open('tel:1930', '_blank')}
              >
                <Phone className="w-4 h-4 mr-2" />
                Call 1930 (Official Helpline)
              </Button>
              <p className="text-xs text-gray-500 mt-2 text-center">
                This is an external service, not managed by CyberSafe Bridge
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
