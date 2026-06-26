import axios from 'axios';

/**
 * SOVEREIGN_AXIOS_INSTANCE
 * The central communication node for all institutional API network traffic.
 */
const axiosInstance = axios.create({
  baseURL: 'http://localhost:5000/api', // Institutional Backend Node
  timeout: 10000, // 10s Synchronization Timeout
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
});

// Optional: Add Institutional Interceptors here for token authorization or logging
axiosInstance.interceptors.request.use(
  (config) => {
    // Attempt to retrieve either a standard or administrative institutional token
    const token = localStorage.getItem('adminToken') || localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default axiosInstance;
