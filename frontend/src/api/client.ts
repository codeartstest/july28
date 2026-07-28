import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response error interceptor
client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const { status, data } = error.response;
      const errorMessage = data?.error?.message || `Request failed with status ${status}`;
      console.error(`API Error [${status}]:`, errorMessage);
      return Promise.reject(new Error(errorMessage));
    }
    if (error.request) {
      console.error('Network Error: No response received');
      return Promise.reject(new Error('Unable to connect to server. Please check your connection.'));
    }
    console.error('Request Error:', error.message);
    return Promise.reject(error);
  }
);

export default client;