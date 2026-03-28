/* eslint-disable no-dupe-keys */
/* eslint-disable no-useless-catch */
import api from "./config";

export const attemptAPI = {
  // Start a quiz attempt
  start: async (attemptData) => {
    try {
      console.log("Starting attempt with data:", attemptData);
      const response = await api.post("/api/attempts/start", attemptData);
      console.log("Start attempt response:", response.data);
      return response.data;
    } catch (error) {
      console.error("Start attempt error details:", {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        config: error.config,
      });
      throw error;
    }
  },

  // Verify access code before starting attempt
  verifyAccessCode: async (quizId, accessCode) => {
    try {
      const response = await api.post("/api/attempts/verify-access", {
        quizId,
        accessCode,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Submit an answer
  submitAnswer: async (attemptId, answerData) => {
    try {
      const response = await api.post(
        `/api/attempts/${attemptId}/answer`,
        answerData,
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Submit quiz (complete attempt)
  submit: async (attemptId, submissionData = {}) => {
    try {
      const response = await api.post(
        `/api/attempts/${attemptId}/submit`,
        submissionData,
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get attempt details
  getAttempt: async (attemptId) => {
    try {
      const response = await api.get(`/api/attempts/${attemptId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get attempt results (after submission)
  getAttemptResults: async (attemptId) => {
    try {
      const response = await api.get(`/api/attempts/${attemptId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get my attempts
  getMyAttempts: async (params = {}) => {
    try {
      const response = await api.get("/api/attempts/my-attempts", { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get all attempts for a quiz (creator only)
  getQuizAttempts: async (quizId, params = {}) => {
    try {
      const response = await api.get(`/api/attempts/quiz/${quizId}`, {
        params,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update attempt progress (save answers mid-quiz)
  updateAttempt: async (attemptId, progressData) => {
    try {
      const response = await api.put(
        `/api/attempts/${attemptId}`,
        progressData,
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Flag a question during attempt
  flagQuestion: async (attemptId, questionId) => {
    try {
      const response = await api.post(`/api/attempts/${attemptId}/flag`, {
        questionId,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Unflag a question during attempt
  unflagQuestion: async (attemptId, questionId) => {
    try {
      const response = await api.post(`/api/attempts/${attemptId}/unflag`, {
        questionId,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update attempt progress (save current state)
  updateAttempt: async (attemptId, progressData) => {
    try {
      const response = await api.put(
        `/api/attempts/${attemptId}`,
        progressData,
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Resume an in-progress attempt
  resume: async (attemptId) => {
    try {
      const response = await api.get(`/api/attempts/${attemptId}/resume`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Start a new attempt (wrapper for convenience)
  startAttempt: async (quizId, accessCode = null) => {
    return attemptAPI.start(quizId, accessCode);
  },

  // Submit attempt (wrapper for convenience)
  submitAttempt: async (attemptId, submissionData = {}) => {
    return attemptAPI.submit(attemptId, submissionData);
  },

  // Get attempt with full details
  getAttemptWithDetails: async (attemptId) => {
    try {
      const response = await api.get(
        `/api/attempts/${attemptId}?includeQuiz=true&includeAnswers=true`,
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export default attemptAPI;
