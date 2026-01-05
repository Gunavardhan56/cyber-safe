import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Splash from './pages/Splash';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import PreviousComplaints from './pages/PreviousComplaints';
import NewComplaint from './pages/NewComplaint';
import ComplaintDetails from './pages/ComplaintDetails';
import Support from './pages/Support';
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminComplaintReview from './pages/admin/AdminComplaintReview';
import { Toaster } from './components/ui/sonner';
import './App.css';

function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAdminAuth, setIsAdminAuth] = useState(false);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('cybersafe_user') || '{}');
    if (user && user.token) {
      setIsAuthenticated(true);
    }

    const admin = localStorage.getItem('cybersafe_admin');
    if (admin) {
      setIsAdminAuth(true);
    }
    
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  const ProtectedRoute = ({ children }) => {
    return isAuthenticated ? children : <Navigate to="/login" />;
  };

  const AdminProtectedRoute = ({ children }) => {
    return isAdminAuth ? children : <Navigate to="/admin/login" />;
  };

  if (showSplash) {
    return <Splash />;
  }

  return (
    <BrowserRouter>
      <Toaster position="top-center" />
      <Routes>
        {/* User Routes */}
        <Route path="/login" element={<Login setIsAuthenticated={setIsAuthenticated} />} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/complaints" element={<ProtectedRoute><PreviousComplaints /></ProtectedRoute>} />
        <Route path="/complaint/:id" element={<ProtectedRoute><ComplaintDetails /></ProtectedRoute>} />
        <Route path="/new-complaint" element={<ProtectedRoute><NewComplaint /></ProtectedRoute>} />
        <Route path="/support" element={<ProtectedRoute><Support /></ProtectedRoute>} />
        
        {/* Admin Routes */}
        <Route path="/admin/login" element={<AdminLogin setIsAdminAuth={setIsAdminAuth} />} />
        <Route path="/admin/dashboard" element={<AdminProtectedRoute><AdminDashboard /></AdminProtectedRoute>} />
        <Route path="/admin/complaint/:id" element={<AdminProtectedRoute><AdminComplaintReview /></AdminProtectedRoute>} />
        
        <Route path="/" element={<Navigate to={isAuthenticated ? "/dashboard" : "/login"} />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
