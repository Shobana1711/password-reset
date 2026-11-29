import axios from 'axios';

// Single axios instance so the base URL is configured in one place
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://password-reset-28jr.onrender.com/api/auth',
});

export default api;
