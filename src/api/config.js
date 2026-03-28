import axios from "axios";
import errorHandler from "../utils/errorHandler";

// API Base URLs
export const BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
export const AI_URL =
  import.meta.env.VITE_AI_API_URL || "http://localhost:8000";

// Create axios instance for main backend
export const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 30000, // 30 seconds
});

// Create axios instance for AI service
export const aiApi = axios.create({
  baseURL: AI_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 60000, // 60 seconds for AI processing
});

// Token refresh state
let isRefreshing = false;
let refreshSubscribers = [];

// Subscribe to token refresh
const subscribeTokenRefresh = (callback) => {
  refreshSubscribers.push(callback);
};

// Notify all subscribers
const onRefreshed = (token) => {
  refreshSubscribers.forEach((callback) => callback(token));
  refreshSubscribers = [];
};

// Refresh access token using refresh token
const refreshAccessToken = async () => {
  try {
    const refreshToken = localStorage.getItem("refreshToken");
    if (!refreshToken) {
      throw new Error("No refresh token available");
    }

    const response = await axios.post(`${BASE_URL}/api/auth/refresh-token`, {
      refreshToken,
    });

    const { token, refreshToken: newRefreshToken } = response.data;

    // Store new tokens
    localStorage.setItem("token", token);
    if (newRefreshToken) {
      localStorage.setItem("refreshToken", newRefreshToken);
    }

    return token;
  } catch (error) {
    // Refresh failed - logout user
    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
    window.location.href = "/login";
    throw error;
  }
};

// Request interceptor - add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// Response interceptor - handle errors and token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Handle token expiration with automatic refresh
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      errorHandler.isAuthError(error)
    ) {
      if (isRefreshing) {
        // Wait for token refresh to complete
        return new Promise((resolve) => {
          subscribeTokenRefresh((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            resolve(api(originalRequest));
          });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const newToken = await refreshAccessToken();
        isRefreshing = false;
        onRefreshed(newToken);

        // Retry original request with new token
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        isRefreshing = false;
        refreshSubscribers = [];
        return Promise.reject(refreshError);
      }
    }

    // Handle other errors with centralized error handler
    // Don't show toast here - let components handle it
    console.error("API Error:", error.response?.data || error.message);

    return Promise.reject(error);
  },
);

// AI API interceptor (no auth needed, but add error handling)
aiApi.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error("AI Service Error:", error.response?.data || error.message);
    return Promise.reject(error);
  },
);

export default api;
