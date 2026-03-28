/* eslint-disable no-useless-catch */
import { aiApi } from "./config";

export const aiServiceAPI = {
  // Analyze text
  analyzeText: async (text, options = {}) => {
    try {
      const response = await aiApi.post("/api/analyze-text", {
        text,
        analyze_sentiment: options.analyzeSentiment ?? true,
        extract_entities: options.extractEntities ?? true,
        identify_topics: options.identifyTopics ?? true,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Generate quiz questions
  generateQuestions: async (text, options = {}) => {
    try {
      const response = await aiApi.post("/api/generate-questions", {
        text,
        num_questions: options.numQuestions || 10,
        difficulty: options.difficulty || "medium",
        question_types: options.questionTypes || [
          "multipleChoice",
          "trueFalse",
        ],
        context_aware: options.contextAware !== false,
        topic: options.topic || null,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Process documents (batch processing)
  processDocuments: async (documents, options = {}) => {
    try {
      const response = await aiApi.post("/api/process-documents", {
        documents,
        extract_text: options.extractText !== false,
        analyze_content: options.analyzeContent !== false,
        generate_summary: options.generateSummary !== false,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Validate question quality
  validateQuestion: async (question) => {
    try {
      const response = await aiApi.post("/api/validate-question", {
        question,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Extract topics from text
  extractTopics: async (text, options = {}) => {
    try {
      const response = await aiApi.post("/api/extract-topics", {
        text,
        max_topics: options.maxTopics || 10,
        min_confidence: options.minConfidence || 0.5,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Check AI service health
  checkHealth: async () => {
    try {
      const response = await aiApi.get("/health");
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get AI service version info
  getVersion: async () => {
    try {
      const response = await aiApi.get("/version");
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Generate question explanations
  generateExplanation: async (question, answer) => {
    try {
      const response = await aiApi.post("/api/generate-explanation", {
        question,
        answer,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Analyze quiz difficulty
  analyzeQuizDifficulty: async (questions) => {
    try {
      const response = await aiApi.post("/api/analyze-difficulty", {
        questions,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Generate similar questions
  generateSimilarQuestions: async (question, count = 3) => {
    try {
      const response = await aiApi.post("/api/generate-similar", {
        question,
        count,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Improve question quality
  improveQuestion: async (question, issues) => {
    try {
      const response = await aiApi.post("/api/improve-question", {
        question,
        issues,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export default aiServiceAPI;
