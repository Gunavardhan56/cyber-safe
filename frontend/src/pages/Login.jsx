import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Shield, Mail, Phone, Check } from 'lucide-react';
import { toast } from 'sonner';
import { authAPI } from '../utils/api';

const Login = ({ setIsAuthenticated }) => {
  const navigate = useNavigate();
  const [loginMethod, setLoginMethod] = useState('mobile');
  const [isNewUser, setIsNewUser] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    email: '',
    otp: '',
    location: false
  });

  const handleSendOTP = async () => {
    const value = loginMethod === 'mobile' ? formData.mobile : formData.email;
    
    if (!value) {
      toast.error('Please enter your ' + (loginMethod === 'mobile' ? 'mobile number' : 'email'));
      return;
    }

    if (loginMethod === 'mobile' && !/^[0-9]{10}$/.test(value)) {
      toast.error('Please enter a valid 10-digit mobile number');
      return;
    }

    if (loginMethod === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      toast.error('Please enter a valid email address');
      return;
    }

    try {
      const phoneNumber = loginMethod === 'mobile' ? `+91${value}` : null;
      const email = loginMethod === 'email' ? value : null;
      
      await authAPI.sendOTP(phoneNumber, email);
      setOtpSent(true);
      toast.success('OTP sent successfully! Use 123456 for demo');
    } catch (error) {
      toast.error(error.message || 'Failed to send OTP');
    }
  };

  const handleVerifyOTP = async () => {
    if (!formData.otp) {
      toast.error('Please enter OTP');
      return;
    }

    if (isNewUser && !formData.name) {
      toast.error('Please enter your name');
      return;
    }

    try {
      const phoneNumber = loginMethod === 'mobile' ? `+91${formData.mobile}` : null;
      const email = loginMethod === 'email' ? formData.email : null;
      
      const result = await authAPI.verifyOTP(
        phoneNumber,
        email,
        formData.otp,
        isNewUser ? formData.name : undefined
      );

      if (result.success) {
        setIsAuthenticated(true);
        toast.success('Welcome to CyberSafe Bridge!');
        navigate('/dashboard');
      }
    } catch (error) {
      toast.error(error.message || 'Invalid OTP. Please use 123456 for demo');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-blue-50 via-white to-green-50">
      <div className="w-full max-w-md fade-in">
        <div className="text-center mb-8">
          <div className="inline-block bg-white rounded-2xl p-4 shadow-lg mb-4">
            <Shield className="w-12 h-12 text-blue-600" strokeWidth={1.5} />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">CyberSafe Bridge</h1>
          <p className="text-gray-600">Secure complaint management</p>
        </div>

        <Card className="shadow-xl border-blue-100">
          <CardHeader>
            <CardTitle>{isNewUser ? 'Create Account' : 'Sign In'}</CardTitle>
            <CardDescription>
              {isNewUser ? 'Register to submit your complaint' : 'Login to access your account'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Tabs value={loginMethod} onValueChange={setLoginMethod} className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="mobile">
                  <Phone className="w-4 h-4 mr-2" />
                  Mobile
                </TabsTrigger>
                <TabsTrigger value="email">
                  <Mail className="w-4 h-4 mr-2" />
                  Email
                </TabsTrigger>
              </TabsList>

              <TabsContent value="mobile" className="space-y-4 mt-4">
                {isNewUser && (
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      placeholder="Enter your full name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>
                )}
                <div className="space-y-2">
                  <Label htmlFor="mobile">Mobile Number</Label>
                  <Input
                    id="mobile"
                    placeholder="10-digit mobile number"
                    maxLength={10}
                    value={formData.mobile}
                    onChange={(e) => setFormData({ ...formData, mobile: e.target.value.replace(/\D/g, '') })}
                  />
                </div>
              </TabsContent>

              <TabsContent value="email" className="space-y-4 mt-4">
                {isNewUser && (
                  <div className="space-y-2">
                    <Label htmlFor="name-email">Full Name</Label>
                    <Input
                      id="name-email"
                      placeholder="Enter your full name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>
                )}
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="your.email@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
              </TabsContent>
            </Tabs>

            {otpSent && (
              <div className="space-y-2 slide-up">
                <Label htmlFor="otp">Enter OTP</Label>
                <Input
                  id="otp"
                  placeholder="Enter 6-digit OTP (use 123456)"
                  maxLength={6}
                  value={formData.otp}
                  onChange={(e) => setFormData({ ...formData, otp: e.target.value.replace(/\D/g, '') })}
                />
                <p className="text-xs text-gray-500">Demo OTP: 123456</p>
              </div>
            )}

            {isNewUser && otpSent && (
              <div className="flex items-center space-x-2 slide-up">
                <input
                  type="checkbox"
                  id="location"
                  checked={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.checked })}
                  className="w-4 h-4 text-blue-600 rounded"
                />
                <Label htmlFor="location" className="text-sm font-normal cursor-pointer">
                  Allow location access (optional)
                </Label>
              </div>
            )}

            {!otpSent ? (
              <Button onClick={handleSendOTP} className="w-full bg-blue-600 hover:bg-blue-700">
                Send OTP
              </Button>
            ) : (
              <Button onClick={handleVerifyOTP} className="w-full bg-green-600 hover:bg-green-700">
                <Check className="w-4 h-4 mr-2" />
                Verify & Continue
              </Button>
            )}

            <div className="text-center">
              <button
                onClick={() => {
                  setIsNewUser(!isNewUser);
                  setOtpSent(false);
                  setFormData({ name: '', mobile: '', email: '', otp: '', location: false });
                }}
                className="text-sm text-blue-600 hover:underline"
              >
                {isNewUser ? 'Already have an account? Sign In' : 'New user? Create Account'}
              </button>
            </div>

            <div className="pt-4 border-t">
              <p className="text-xs text-gray-500 text-center">
                Aadhaar login - Coming soon
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Admin Login Link */}
        <div className="mt-6 text-center">
          <button
            onClick={() => navigate('/admin/login')}
            className="text-sm text-gray-600 hover:text-slate-900 underline"
          >
            Admin Portal Login
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
