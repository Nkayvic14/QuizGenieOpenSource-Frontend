/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useEffect } from "react";
import { authAPI } from "../api/auth";
import errorHandler from "../utils/errorHandler";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Check if user is logged in on mount
    const initAuth = async () => {
      try {
        const token = localStorage.getItem("token");
        if (token) {
          // Get fresh user data from server
          const response = await authAPI.getProfile();
          setUser(response.user || response.data);
          setIsAuthenticated(true);
        } else {
          // Try to get cached user data
          const cachedUser = authAPI.getCurrentUser();
          if (cachedUser) {
            setUser(cachedUser);
            setIsAuthenticated(false); // Not authenticated without token
          }
        }
      } catch (error) {
        console.error("Auth initialization error:", error);
        // If token is invalid, clear it
        authAPI.logout();
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  const login = async (credentials) => {
    try {
      const response = await authAPI.login(credentials);
      setUser(response.user || response.data);
      setIsAuthenticated(true);
      errorHandler.success("Login successful!");
      return response;
    } catch (error) {
      errorHandler.handle(error, "Login");
      throw error;
    }
  };

  const register = async (userData) => {
    try {
      const response = await authAPI.register(userData);
      setUser(response.user || response.data);
      setIsAuthenticated(true);
      errorHandler.success("Registration successful! Welcome to QuizGenie!");
      return response;
    } catch (error) {
      errorHandler.handle(error, "Registration");
      throw error;
    }
  };

  const logout = async () => {
    try {
      await authAPI.logout();
      setUser(null);
      setIsAuthenticated(false);
    } catch (error) {
      console.error("Logout error:", error);
      // Clear state even if API call fails
      setUser(null);
      setIsAuthenticated(false);
    }
  };

  const updateUser = (userData) => {
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
  };

  const refreshProfile = async () => {
    try {
      const response = await authAPI.getProfile();
      setUser(response.user || response.data);
      return response;
    } catch (error) {
      errorHandler.handle(error, "Refresh Profile");
      throw error;
    }
  };

  const value = {
    user,
    loading,
    isAuthenticated,
    login,
    register,
    logout,
    updateUser,
    refreshProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};

export default AuthContext;
