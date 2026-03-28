import { useState } from "react";
import { quizAPI } from "../api/quiz";
import { toast } from "react-hot-toast";

export const useQuiz = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const createQuiz = async (quizData) => {
    setLoading(true);
    setError(null);
    try {
      const response = await quizAPI.create(quizData);
      toast.success("Quiz created successfully!");
      return response;
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create quiz");
      toast.error(err.response?.data?.message || "Failed to create quiz");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getQuizzes = async (params) => {
    setLoading(true);
    setError(null);
    try {
      const response = await quizAPI.getAll(params);
      return response;
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch quizzes");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getQuiz = async (quizId) => {
    setLoading(true);
    setError(null);
    try {
      const response = await quizAPI.getById(quizId);
      return response;
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch quiz");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateQuiz = async (quizId, updateData) => {
    setLoading(true);
    setError(null);
    try {
      const response = await quizAPI.update(quizId, updateData);
      toast.success("Quiz updated successfully!");
      return response;
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update quiz");
      toast.error(err.response?.data?.message || "Failed to update quiz");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteQuiz = async (quizId) => {
    setLoading(true);
    setError(null);
    try {
      const response = await quizAPI.delete(quizId);
      toast.success("Quiz deleted successfully!");
      return response;
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete quiz");
      toast.error(err.response?.data?.message || "Failed to delete quiz");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const publishQuiz = async (quizId) => {
    setLoading(true);
    setError(null);
    try {
      const response = await quizAPI.publish(quizId);
      toast.success("Quiz published successfully!");
      return response;
    } catch (err) {
      setError(err.response?.data?.message || "Failed to publish quiz");
      toast.error(err.response?.data?.message || "Failed to publish quiz");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    createQuiz,
    getQuizzes,
    getQuiz,
    updateQuiz,
    deleteQuiz,
    publishQuiz,
  };
};

export default useQuiz;
