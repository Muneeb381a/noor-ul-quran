import axios from 'axios';
import { API_BASE } from '../config';

const api = axios.create({ baseURL: `${API_BASE}/api` });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('nq_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const isSignIn = ['/auth/login', '/auth/register'].includes(err.config?.url);
    if (err.response?.status === 401 && !isSignIn) {
      localStorage.removeItem('nq_token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;
