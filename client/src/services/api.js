// Axios HTTP client for making API requests
import axios from 'axios';

/**
 * api — pre-configured Axios instance for communicating with the backend.
 * Base URL is set to '/api' which is proxied to the Express server by Vite.
 * Automatically attaches the JWT token to every request and handles
 * 401 (unauthorized) responses by clearing auth state and redirecting.
 */
const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Request Interceptor — automatically attaches the JWT token from
 * localStorage to the Authorization header of every outgoing request.
 * This ensures all API calls are authenticated without manual header setup.
 */
// Add JWT token to every request automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Response Interceptor — handles 401 (Unauthorized) errors globally.
 * When a 401 is received (token expired or invalid), clears stored
 * auth data and redirects the user to the login page.
 */
// Handle 401 errors (expired/invalid token)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
