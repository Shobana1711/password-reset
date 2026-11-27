import axios from 'axios';

// Single axios instance so the base URL is configured in one place
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api/auth',
});

export default api;
