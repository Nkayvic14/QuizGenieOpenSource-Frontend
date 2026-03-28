/* eslint-disable no-useless-catch */
import api from "./config";

export const analyticsAPI = {
  // Get dashboard analytics
  getDashboard: async () => {
    try {
      const response = await api.get("/api/analytics/dashboard");
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get quiz analytics
  getQuizAnalytics: async (quizId, params = {}) => {
    try {
      const response = await api.get(`/api/analytics/quiz/${quizId}`, {
        params,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get leaderboard
  getLeaderboard: async (params = {}) => {
    try {
      const response = await api.get("/api/analytics/leaderboard", { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get user statistics
  getUserStats: async () => {
    try {
      const response = await api.get("/api/analytics/user-stats");
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get user report (detailed analytics for a specific user)
  getUserReport: async (userId) => {
    try {
      const response = await api.get(`/api/analytics/user/${userId}/report`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get performance trends
  getPerformanceTrends: async (period = "monthly") => {
    try {
      const response = await api.get("/api/analytics/performance-trends", {
        params: { period },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get subject performance
  getSubjectPerformance: async () => {
    try {
      const response = await api.get("/api/analytics/subject-performance");
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get system analytics (admin only)
  getSystemAnalytics: async (params = {}) => {
    try {
      const response = await api.get("/api/analytics/system", { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get quiz question performance
  getQuestionPerformance: async (quizId) => {
    try {
      const response = await api.get(`/api/analytics/quiz/${quizId}/questions`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get time-based analytics
  getTimeBasedAnalytics: async (params = {}) => {
    try {
      const response = await api.get("/api/analytics/time-based", { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get student engagement analytics
  getEngagementAnalytics: async (params = {}) => {
    try {
      const response = await api.get("/api/analytics/engagement", { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get quiz completion rates
  getCompletionRates: async (params = {}) => {
    try {
      const response = await api.get("/api/analytics/completion-rates", {
        params,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get score distribution for a quiz
  getScoreDistribution: async (quizId) => {
    try {
      const response = await api.get(
        `/api/analytics/quiz/${quizId}/score-distribution`,
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Export analytics data
  exportAnalytics: async (type, params = {}) => {
    try {
      const response = await api.get(`/api/analytics/export/${type}`, {
        params,
        responseType: "blob",
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  // Get creator dashboard analytics
  getCreatorDashboard: async () => {
    try {
      const response = await api.get("/api/analytics/creator/dashboard");
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get creator leaderboard
  getCreatorLeaderboard: async (params = {}) => {
    try {
      const response = await api.get("/api/analytics/creator/leaderboard", {
        params,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export default analyticsAPI;
