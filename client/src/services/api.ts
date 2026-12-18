import axios from 'axios';
import { loginUrlFor } from '../utils/returnPath';

export const TOKEN_KEY = 'token';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url: string = error.config?.url ?? '';
    const isCredentialCall = url.includes('/auth/login') || url.includes('/auth/change-password');
    if (error.response?.status === 401 && !isCredentialCall) {
      localStorage.removeItem(TOKEN_KEY);
      const { pathname, search } = window.location;
      if (!pathname.startsWith('/login')) {
        window.location.href = loginUrlFor(pathname + search);
      }
    }
    return Promise.reject(error);
  }
);

export default api;