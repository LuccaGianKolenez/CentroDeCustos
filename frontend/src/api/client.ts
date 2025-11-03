import axios from "axios";
import { useAuth } from "../store/auth";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000",
  withCredentials: false
});

// Evita falhas com mocks de axios nos testes
const isTest = typeof process !== "undefined" && process.env.NODE_ENV === "test";

if (!isTest && (api as any)?.interceptors?.request) {
  api.interceptors.request.use((config) => {
    const { token } = useAuth.getState();
    if (token) {
      config.headers = { ...(config.headers || {}), Authorization: `Bearer ${token}` };
    }
    return config;
  });
}
