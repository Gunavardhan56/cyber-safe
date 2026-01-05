/**
 * API utility for backend communication
 */

// In development, use relative URLs (proxy handles routing to backend)
// In production, use full URL or REACT_APP_API_URL
const API_BASE_URL = process.env.REACT_APP_API_URL || 
  (process.env.NODE_ENV === 'production' ? 'http://localhost:3000' : '');

// Get auth token from localStorage
const getAuthToken = () => {
  const user = JSON.parse(localStorage.getItem('cybersafe_user') || '{}');
  return user.token || null;
};

// Get user data from localStorage
const getUser = () => {
  return JSON.parse(localStorage.getItem('cybersafe_user') || '{}');
};

// Set user data in localStorage
const setUser = (userData) => {
  localStorage.setItem('cybersafe_user', JSON.stringify(userData));
};

// API request helper
const apiRequest = async (endpoint, options = {}) => {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    let data;
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    } else {
      const text = await response.text();
      throw new Error(text || 'An error occurred');
    }

    if (!response.ok) {
      throw new Error(data.message || data.error || 'An error occurred');
    }

    return data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Network error. Please check your connection.');
  }
};

// Auth APIs
export const authAPI = {
  sendOTP: async (phoneNumber, email) => {
    return apiRequest('/auth/send-otp', {
      method: 'POST',
      body: JSON.stringify({ phoneNumber, email }),
    });
  },

  verifyOTP: async (phoneNumber, email, otp, name) => {
    const result = await apiRequest('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ phoneNumber, email, otp, name }),
    });

    if (result.success && result.data) {
      // Store user data with token
      setUser({
        ...result.data.user,
        token: result.data.token,
        isNewUser: result.data.isNewUser,
      });
    }

    return result;
  },
};

// Complaint APIs
export const complaintAPI = {
  // Analyze description to get category and extracted data
  analyzeDescription: async (description) => {
    return apiRequest('/complaints/analyze', {
      method: 'POST',
      body: JSON.stringify({ text: description }),
    });
  },

  // Create a new complaint
  createComplaint: async (originalText, category, formData) => {
    return apiRequest('/complaints', {
      method: 'POST',
      body: JSON.stringify({
        originalText,
        category,
        formData,
      }),
    });
  },

  // Get user's complaints
  getComplaints: async (filters = {}) => {
    const queryParams = new URLSearchParams();
    if (filters.status) queryParams.append('status', filters.status);
    if (filters.category) queryParams.append('category', filters.category);

    const query = queryParams.toString();
    return apiRequest(`/complaints${query ? `?${query}` : ''}`);
  },

  // Get complaint by ID
  getComplaint: async (id) => {
    return apiRequest(`/complaints/${id}`);
  },

  // Get complaint status
  getComplaintStatus: async (id) => {
    return apiRequest(`/complaints/${id}/status`);
  },
};

// Support APIs
export const supportAPI = {
  getMessages: async (complaintId) => {
    return apiRequest(`/support/complaints/${complaintId}/messages`);
  },

  sendMessage: async (complaintId, messageText) => {
    return apiRequest(`/support/complaints/${complaintId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ messageText }),
    });
  },
};

export { getAuthToken, getUser, setUser };

