import api from "./config";

export const challengeAPI = {
  create: async ({ quizId, attemptId }) => {
    const res = await api.post("/api/challenges/create", { quizId, attemptId });
    return res.data;
  },
  getByToken: async (token) => {
    const res = await api.get(`/api/challenges/${token}`);
    return res.data;
  },
  getResult: async (token, attemptId) => {
    const res = await api.get(`/api/challenges/${token}/result/${attemptId}`);
    return res.data;
  },
};
