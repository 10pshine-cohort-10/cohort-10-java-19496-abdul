import axios from 'axios';

const API_URL = 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Har request ke sath token bhejein (storage failures handle karte hue)
api.interceptors.request.use((config) => {
  let token = null;

  try {
    token = localStorage.getItem('token');
  } catch (error) {
    console.error("Failed to read from localStorage:", error);
  }

  if (!token) {
    try {
      token = sessionStorage.getItem('token');
    } catch (error) {
      console.error("Failed to read from sessionStorage:", error);
    }
  }

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export const registerUser = (userData) => api.post('/auth/register', userData);
export const loginUser = (loginData) => api.post('/auth/login', loginData);
export const getProfile = () => api.get('/users/profile');
export const changePassword = (passwordData) => api.post('/users/change-password', passwordData);

export default api;