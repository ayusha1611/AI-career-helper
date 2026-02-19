import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me')
};

// Resume API
export const resumeAPI = {
  upload: (formData) => api.post('/resume/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getAll: () => api.get('/resume'),
  getById: (id) => api.get(`/resume/${id}`),
  analyze: (id, jobDescription) => api.post(`/resume/${id}/analyze`, { jobDescription }),
  delete: (id) => api.delete(`/resume/${id}`)
};

// Jobs API
export const jobsAPI = {
  getAll: (params) => api.get('/jobs', { params }),
  getById: (id) => api.get(`/jobs/${id}`),
  match: (resumeId) => api.post('/jobs/match', { resumeId }),
  create: (data) => api.post('/jobs', data)
};

// Interview API
export const interviewAPI = {
  start: (data) => api.post('/interview/start', data),
  submitAnswer: (data) => api.post('/interview/answer', data),
  complete: (sessionId) => api.post('/interview/complete', { sessionId }),
  getSessions: () => api.get('/interview/sessions'),
  getSession: (id) => api.get(`/interview/sessions/${id}`)
};

// Skills API
export const skillsAPI = {
  getMySkills: () => api.get('/skills/my-skills')
};

export default api;
