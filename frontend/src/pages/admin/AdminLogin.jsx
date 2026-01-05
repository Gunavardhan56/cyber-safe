import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Shield, Lock } from 'lucide-react';
import { toast } from 'sonner';

const AdminLogin = ({ setIsAdminAuth }) => {
  const navigate = useNavigate();
  const [credentials, setCredentials] = useState({ adminId: '', password: '' });

  const handleLogin = (e) => {
    e.preventDefault();
    
    // Mock authentication - demo credentials
    if (credentials.adminId === 'admin' && credentials.password === 'admin123') {
      localStorage.setItem('cybersafe_admin', JSON.stringify({
        adminId: credentials.adminId,
        loginAt: new Date().toISOString()
      }));
      setIsAdminAuth(true);
      toast.success('Admin login successful');
      navigate('/admin/dashboard');
    } else {
      toast.error('Invalid credentials. Use admin / admin123');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 p-4">
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader className="text-center">
          <div className="mx-auto bg-slate-900 rounded-2xl p-4 w-fit mb-4">
            <Shield className="w-10 h-10 text-white" strokeWidth={1.5} />
          </div>
          <CardTitle className="text-2xl">Admin Portal</CardTitle>
          <CardDescription>CyberSafe Bridge - Data Validation Desk</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="adminId">Admin ID</Label>
              <Input
                id="adminId"
                placeholder="Enter admin ID"
                value={credentials.adminId}
                onChange={(e) => setCredentials({ ...credentials, adminId: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter password"
                value={credentials.password}
                onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
                required
              />
            </div>
            <Button type="submit" className="w-full bg-slate-900 hover:bg-slate-800">
              <Lock className="w-4 h-4 mr-2" />
              Login to Admin Panel
            </Button>
            <p className="text-xs text-center text-gray-500 mt-4">
              Demo credentials: admin / admin123
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminLogin;
