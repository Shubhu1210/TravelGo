/* axios.js — axios instance with token interceptor and 401 auto-logout */
import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:5000/api',
  withCredentials: true, // forwards cookies if httpOnly strategy is adopted
});

// Attach JWT Bearer token to every outgoing request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('travelgo_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auto-logout on 401 — token expired or revoked
API.interceptors.response.use(
  (response) => response,
  (networkError) => {
    if (networkError.response?.status === 401) {
      localStorage.removeItem('travelgo_token');
      // Only redirect if not already on an auth page
      if (!window.location.pathname.startsWith('/login') &&
          !window.location.pathname.startsWith('/register')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(networkError);
  }
);

export default API;