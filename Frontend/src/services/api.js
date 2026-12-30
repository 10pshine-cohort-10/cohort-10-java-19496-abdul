import axios from 'axios';

const API_URL = 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Helper: consistent token retrieval (tab-scoped first, then persistent)
export const getStoredToken = () => {
  try {
    const sessionToken = sessionStorage.getItem('token');
    if (sessionToken) return sessionToken;
  } catch (error) {
    console.error("Failed to read from sessionStorage:", error);
  }

  try {
    return localStorage.getItem('token');
  } catch (error) {
    console.error("Failed to read from localStorage:", error);
    return null;
  }
};

// Request Interceptor: Token ko config se attach karein
api.interceptors.request.use((config) => {
  // Agar config mein already token set hai (from component), use karein
  if (!config.headers.Authorization) {
    const token = config.token || getStoredToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

export const registerUser = (userData) => api.post('/auth/register', userData);
export const loginUser = (loginData) => api.post('/auth/login', loginData);

// Protected calls: token explicitly pass karein
export const getProfile = (token) =>
  api.get('/users/profile', {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

export const changePassword = (passwordData, token) =>
  api.post('/users/change-password', passwordData, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

// Contacts API (Chunk 1)
export const getContacts = (page = 0, size = 10, token) =>
  api.get(`/contacts?page=${page}&size=${size}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

export default api;