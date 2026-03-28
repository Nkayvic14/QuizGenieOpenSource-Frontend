import api from "./config";

export const leaderboardAPI = {
  getGlobal: async (limit = 20) => {
    const res = await api.get(`/api/leaderboard/global?limit=${limit}`);
    return res.data;
  },
  getByQuiz: async (quizId, limit = 20) => {
    const res = await api.get(`/api/leaderboard/quiz/${quizId}?limit=${limit}`);
    return res.data;
  },
  getBySubject: async (subject, limit = 20) => {
    const res = await api.get(
      `/api/leaderboard/subject/${encodeURIComponent(subject)}?limit=${limit}`,
    );
    return res.data;
  },
};
