import axios from 'axios';

const configuredApiBase = (import.meta.env.VITE_API_URL || '').trim().replace(/\/$/, '');
const isRemoteBrowser =
  typeof window !== 'undefined' &&
  !['localhost', '127.0.0.1'].includes(window.location.hostname);
const pointsToLocalhost = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(
  configuredApiBase
);

export const API_BASE =
  configuredApiBase && !(isRemoteBrowser && pointsToLocalhost)
    ? configuredApiBase
    : import.meta.env.DEV && !isRemoteBrowser
    ? 'http://localhost:5000/api'
    : '/api';

export const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('northway_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && window.location.pathname.startsWith('/admin') && window.location.pathname !== '/admin/login') {
      localStorage.removeItem('northway_token');
    }
    return Promise.reject(error);
  }
);

export const resolveAssetUrl = (url?: string) => {
  if (!url) return '';
  if (
    url.startsWith('http://') ||
    url.startsWith('https://') ||
    url.startsWith('data:') ||
    url.startsWith('blob:') ||
    url.startsWith('/samples/')
  ) {
    return url;
  }
  if (url.startsWith('/uploads/')) {
    const customUploadsBase = (import.meta.env.VITE_UPLOADS_BASE_URL || '').trim().replace(/\/$/, '');
    const inferredServerRoot = API_BASE.replace(/\/api\/?$/, '');
    const base = customUploadsBase || inferredServerRoot;
    return base ? `${base}${url}` : url;
  }
  return url;
};
