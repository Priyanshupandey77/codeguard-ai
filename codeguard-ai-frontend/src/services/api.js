import axios from "axios";

const rawBaseUrl = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, "");

if (!rawBaseUrl) {
  console.warn("VITE_API_URL is not set; falling back to /api");
}

const baseURL = rawBaseUrl
  ? rawBaseUrl.endsWith("/api")
    ? rawBaseUrl
    : `${rawBaseUrl}/api`
  : "/api";

const api = axios.create({
  baseURL,
});

export default api;
