import axios from "axios";

// Point this at your FastAPI backend (Step 6 in the blueprint).
// During local dev this is usually http://localhost:8000
export const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:8000";

const client = axios.create({ baseURL: API_BASE_URL });

// Attach the stored auth token (if any) to every request automatically.
client.interceptors.request.use((config) => {
  const token = localStorage.getItem("khadamni_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default client;
