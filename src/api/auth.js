/* eslint-disable no-useless-catch */
import api from "./config";
import errorHandler from "../utils/errorHandler";
import { disconnectSocket } from "../hooks/useSocket";

export const authAPI = {
  // Register new user
  register: async (userData) => {
    try {
      const response = await api.post("/api/auth/register", userData);
      const { token, refreshToken, user } = response.data;

      // Store tokens and user data
      if (token) {
        localStorage.setItem("token", token);
      }
      if (refreshToken) {
        localStorage.setItem("refreshToken", refreshToken);
      }
      if (user) {
        localStorage.setItem("user", JSON.stringify(user));
      }

      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Login user
  login: async (credentials) => {
    try {
      const response = await api.post("/api/auth/login", credentials);
      const { token, refreshToken, user } = response.data;

      // Store tokens and user data
      if (token) {
        localStorage.setItem("token", token);
      }
      if (refreshToken) {
        localStorage.setItem("refreshToken", refreshToken);
      }
      if (user) {
        localStorage.setItem("user", JSON.stringify(user));
      }

      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get current user profile
  getProfile: async () => {
    try {
      const response = await api.get("/api/auth/me");

      // Update stored user data
      if (response.data.user) {
        localStorage.setItem("user", JSON.stringify(response.data.user));
      }

      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Refresh access token
  refreshToken: async () => {
    try {
      const refreshToken = localStorage.getItem("refreshToken");
      if (!refreshToken) {
        throw new Error("No refresh token available");
      }

      const response = await api.post("/api/auth/refresh-token", {
        refreshToken,
      });

      const { token, refreshToken: newRefreshToken } = response.data;

      // Update stored tokens
      if (token) {
        localStorage.setItem("token", token);
      }
      if (newRefreshToken) {
        localStorage.setItem("refreshToken", newRefreshToken);
      }

      return response.data;
    } catch (error) {
      // If refresh fails, logout user
      authAPI.logout();
      throw error;
    }
  },

  // Logout user
  logout: async () => {
    try {
      // Call logout endpoint
      await api.post("/api/auth/logout");
    } catch (error) {
      console.error("Logout API error:", error);
      // Continue with local cleanup even if API call fails
    } finally {
      // Clear local storage
      localStorage.removeItem("token");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("user");

      // Disconnect socket
      disconnectSocket();

      // Redirect to login
      window.location.href = "/login";
    }
  },

  // Forgot password
  forgotPassword: async (email) => {
    try {
      const response = await api.post("/api/auth/forgot-password", { email });
      errorHandler.success("Password reset email sent! Check your inbox.");
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Reset password
  resetPassword: async (resetToken, newPassword) => {
    try {
      const response = await api.post(
        `/api/auth/reset-password/${resetToken}`,
        {
          password: newPassword,
        },
      );
      errorHandler.success("Password reset successful! You can now log in.");
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update password (for logged-in users)
  updatePassword: async (currentPassword, newPassword) => {
    try {
      const response = await api.put("/api/auth/update-password", {
        currentPassword,
        newPassword,
      });
      errorHandler.success("Password updated successfully!");
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get current user from localStorage
  getCurrentUser: () => {
    const userStr = localStorage.getItem("user");
    return userStr ? JSON.parse(userStr) : null;
  },

  // Check if user is authenticated
  isAuthenticated: () => {
    return !!localStorage.getItem("token");
  },

  // Get auth headers
  getAuthHeaders: () => {
    const token = localStorage.getItem("token");
    return token
      ? {
          Authorization: `Bearer ${token}`,
        }
      : {};
  },
};

export default authAPI;
