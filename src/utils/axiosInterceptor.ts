import axios, { type InternalAxiosRequestConfig } from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_BASE_URL,
  withCredentials: true,
});
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem('anipiaToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
