import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
});

let accessTokenGetter = () => null;
let onUnauthorized = () => {};

export const setAccessTokenGetter = (fn) => { accessTokenGetter = fn; };
export const setOnUnauthorized = (fn) => { onUnauthorized = fn; };

api.interceptors.request.use((config) => {
  const token = accessTokenGetter();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (r) => r,
  async (error) => {
    const original = error.config;
    const url = original?.url || '';
    const isAuthFlow =
      url.includes('/auth/refresh') ||
      url.includes('/auth/login') ||
      url.includes('/auth/register');

    if (error.response?.status === 401 && !original._retry && !isAuthFlow) {
      original._retry = true;
      try {
        const { data } = await api.post('/auth/refresh');
        const newToken = data?.data?.accessToken;
        if (newToken) {
          window.dispatchEvent(new CustomEvent('auth:token', { detail: newToken }));
          original.headers.Authorization = `Bearer ${newToken}`;
          return api(original);
        }
      } catch {
        onUnauthorized();
      }
    }
    return Promise.reject(error);
  }
);

export default api;