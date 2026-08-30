import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 responses
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const classesAPI = {
  getAll: (params) => api.get('/classes/', { params }),
  getOne: (id) => api.get(`/classes/${id}/`),
  create: (data) => api.post('/classes/', data),
  update: (id, data) => api.put(`/classes/${id}/`, data),
  delete: (id) => api.delete(`/classes/${id}/`),
  getSubjects: () => api.get('/classes/subjects/'),
  getGradeLevels: () => api.get('/classes/grade_levels/'),
};

export const teachersAPI = {
  getAll: (params) => api.get('/teachers/', { params }),
  getOne: (id) => api.get(`/teachers/${id}/`),
  create: (data) => api.post('/teachers/', data),
  update: (id, data) => api.put(`/teachers/${id}/`, data),
  delete: (id) => api.delete(`/teachers/${id}/`),
  getSubjects: () => api.get('/teachers/subjects/'),
  getClasses: (id) => api.get(`/teachers/${id}/classes/`),
};

export const enrollmentsAPI = {
  create: (data) => api.post('/enrollments/', data),
  getAll: (params) => api.get('/enrollments/', { params }),
  getOne: (id) => api.get(`/enrollments/${id}/`),
  updateStatus: (id, status) => api.patch(`/enrollments/${id}/update_status/`, { status }),
  getStats: () => api.get('/enrollments/stats/'),
};

export const enquiriesAPI = {
  create: (data) => api.post('/enquiries/', data),
  getAll: (params) => api.get('/enquiries/', { params }),
};

export const authAPI = {
  login: (credentials) => api.post('/auth/login/', credentials),
  refresh: (refresh_token) => api.post('/auth/refresh/', { refresh: refresh_token }),
  logout: (refresh_token) => api.post('/users/logout/', { refresh_token }),
  me: () => api.get('/users/me/'),
  dashboardStats: () => api.get('/users/dashboard_stats/'),
};

export default api;
