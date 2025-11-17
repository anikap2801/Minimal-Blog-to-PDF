import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:4000/api", // Fixed backend URL
  // Puppeteer conversions may take longer than the default 15s.
  // Increase timeout so browser waits while server generates PDFs.
  timeout: 120000,
});

// Automatically attach token if exists
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
