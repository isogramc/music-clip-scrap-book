import axios from "axios";

export const AUTH_STORAGE_KEY = "pianoTutorAuth";

export function readSavedSession() {
  try {
    return JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY));
  } catch {
    return null;
  }
}

// One shared client. The backend on Render can take up to a minute to wake up.
const api = axios.create({
  baseURL: import.meta.env.VITE_APP_API_URL,
  timeout: 60000,
});

api.interceptors.request.use((config) => {
  const token = readSavedSession()?.token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthCall = error.config?.url?.startsWith("/auth/login") || error.config?.url?.startsWith("/auth/signup");
    if (error.response?.status === 401 && !isAuthCall) {
      window.dispatchEvent(new Event("auth:expired"));
    }
    return Promise.reject(error);
  }
);

export function errorMessage(error, fallback = "Something went wrong. Please try again.") {
  if (error?.code === "ECONNABORTED") return "The server took too long to answer. Please try again.";
  return error?.response?.data?.message || fallback;
}

export default api;
