import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authAPI = {
  sendOTP: (email: string) => api.post('/auth/send-otp', { email }),
  verifyOTP: (email: string, otp: string) => api.post('/auth/verify-otp', { email, otp }),
  register: (data: any) => api.post('/auth/register', data),
  demoLogin: (role: string) => api.post('/auth/demo-login', { role }),
};

// Users API
export const usersAPI = {
  getMe: () => api.get('/users/me'),
  updateMe: (data: any) => api.put('/users/me', data),
  getUser: (id: string) => api.get(`/users/${id}`),
};

// Matching API
export const matchingAPI = {
  getMatches: () => api.get('/matching/matches'),
  getAIMatches: () => api.get('/ai/intelligent-matching'),
  search: (params: any) => api.get('/matching/search', { params }),
};

// Mentorship API
export const mentorshipAPI = {
  createRequest: (data: any) => api.post('/mentorship/requests', data),
  getRequests: (params?: any) => api.get('/mentorship/requests', { params }),
  updateRequest: (id: string, data: any) => api.put(`/mentorship/requests/${id}`, data),
  submitFeedback: (id: string, data: any) => api.post(`/mentorship/requests/${id}/feedback`, data),
};

// Referrals API
export const referralsAPI = {
  create: (data: any) => api.post('/referrals', data),
  getAll: (params?: any) => api.get('/referrals', { params }),
  verify: (token: string) => api.post('/referrals/verify', { token }),
  updateStatus: (id: string, data: any) => api.put(`/referrals/${id}/status`, data),
};

// Jobs API
export const jobsAPI = {
  getAll: (params?: any) => api.get('/jobs', { params }),
  getById: (id: string) => api.get(`/jobs/${id}`),
};

// Admin API
export const adminAPI = {
  getMetrics: () => api.get('/admin/metrics'),
  exportReferrals: () => api.get('/admin/export/referrals', { responseType: 'blob' }),
};

export default api;






