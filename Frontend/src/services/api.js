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

export const logoutUser = (token) =>
  api.post('/auth/logout', {}, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

// Protected calls: token explicitly pass karein
export const getProfile = (token) =>
  api.get('/users/profile', {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

export const changePassword = (passwordData, token) =>
  api.post('/users/change-password', passwordData, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

export const uploadProfilePicture = (base64Image, token) =>
  api.post('/users/profile-picture', { image: base64Image }, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

// Contacts API
export const getContacts = (page = 0, size = 10, search = '', token) => {
  const params = new URLSearchParams({ page, size });
  if (search && search.trim()) params.append('search', search.trim());

  return api.get(`/contacts?${params.toString()}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
};

export const createContact = (contactData, token) =>
  api.post('/contacts', contactData, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

export const updateContact = (id, contactData, token) =>
  api.put(`/contacts/${id}`, contactData, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

export const deleteContact = (id, token) =>
  api.delete(`/contacts/${id}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

export default api;