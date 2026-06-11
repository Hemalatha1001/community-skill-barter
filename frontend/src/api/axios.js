import axios from 'axios';

const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'}/api`,
  withCredentials: false,
});

api.interceptors.request.use((config) => {
  try {
    const user = JSON.parse(localStorage.getItem('skillUser') || 'null');
    if (user?.token) config.headers.Authorization = `Bearer ${user.token}`;
  } catch (e) {
    console.error('Error parsing user in axios interceptor', e);
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('skillUser');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;
