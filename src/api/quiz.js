import api from "./config";

export const quizAPI = {
  generate: async (quizData) => {
    try {
      const backendData = {
        fileIds: quizData.fileIds,
        title: quizData.title,
        numQuestions:
          quizData.numQuestions || quizData.settings?.numberOfQuestions || 10,
        difficulty:
          quizData.difficulty || quizData.settings?.difficulty || "mixed",
        questionTypes: quizData.questionTypes ||
          quizData.settings?.questionTypes || ["multipleChoice", "trueFalse"],
      };

      console.log("Generating quiz with data:", backendData);

      const response = await api.post("/api/quizzes/generate", backendData);
      return response.data;
    } catch (error) {
      console.error(
        "Quiz generation error:",
        error.response?.data || error.message,
      );
      throw error;
    }
  },

  // Get quiz by ID
  getQuizById: async (quizId, params = {}) => {
    try {
      const response = await api.get(`/api/quizzes/${quizId}`, { params });
      return response.data;
    } catch (error) {
      console.error("Get quiz error:", error);
      throw error;
    }
  },

  // Get questions for a quiz
  getQuizQuestions: async (quizId) => {
    try {
      const response = await api.get(`/api/quizzes/${quizId}/questions`);
      return response.data;
    } catch (error) {
      console.error("Get quiz questions error:", error);
      throw error;
    }
  },

  // Update a question
  updateQuestion: async (quizId, questionId, questionData) => {
    try {
      const response = await api.put(
        `/api/quizzes/${quizId}/questions/${questionId}`,
        questionData,
      );
      return response.data;
    } catch (error) {
      console.error("Update question error:", error);
      throw error;
    }
  },

  // Delete a question
  deleteQuestion: async (quizId, questionId) => {
    try {
      const response = await api.delete(
        `/api/quizzes/${quizId}/questions/${questionId}`,
      );
      return response.data;
    } catch (error) {
      console.error("Delete question error:", error);
      throw error;
    }
  },

  // Retry quiz generation
  retryGeneration: async (quizId) => {
    try {
      const response = await api.post(
        `/api/quizzes/${quizId}/retry-generation`,
      );
      return response.data;
    } catch (error) {
      console.error("Retry generation error:", error);
      throw error;
    }
  },

  // Get quiz generation status
  getGenerationStatus: async (quizId) => {
    try {
      const response = await api.get(
        `/api/quizzes/${quizId}/generation-status`,
      );
      return response.data;
    } catch (error) {
      console.error("Get generation status error:", error);
      throw error;
    }
  },

  // Get all quizzes
  getAllQuizzes: async (params = {}) => {
    try {
      const response = await api.get("/api/quizzes", { params });
      return response.data;
    } catch (error) {
      console.error("Get all quizzes error:", error);
      throw error;
    }
  },

  // Get my quizzes
  getMyQuizzes: async () => {
    try {
      const response = await api.get("/api/quizzes/my-quizzes");
      return response.data;
    } catch (error) {
      console.error("Get my quizzes error:", error);
      throw error;
    }
  },

  // Update quiz
  updateQuiz: async (quizId, updateData) => {
    try {
      const response = await api.put(`/api/quizzes/${quizId}`, updateData);
      return response.data;
    } catch (error) {
      console.error("Update quiz error:", error);
      throw error;
    }
  },

  // Delete quiz
  deleteQuiz: async (quizId) => {
    try {
      const response = await api.delete(`/api/quizzes/${quizId}`);
      return response.data;
    } catch (error) {
      console.error("Delete quiz error:", error);
      throw error;
    }
  },

  // Publish quiz (public or private)
  publishQuiz: async (quizId, visibility = "public") => {
    try {
      const response = await api.post(`/api/quizzes/${quizId}/publish`, {
        visibility,
      });
      return response.data;
    } catch (error) {
      console.error("Publish quiz error:", error);
      throw error;
    }
  },

  // Get quiz by access code
  getQuizByAccessCode: async (accessCode) => {
    try {
      const response = await api.post("/api/quizzes/access-code", {
        accessCode: accessCode.trim().toUpperCase(),
      });
      return response.data;
    } catch (error) {
      console.error("Get quiz by access code error:", error);
      throw error;
    }
  },
};
