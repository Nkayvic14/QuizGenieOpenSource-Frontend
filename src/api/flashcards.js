import api from "./config";

export const flashcardAPI = {
  generate: async ({ fileIds, title, numCards, linkedQuiz }) => {
    const res = await api.post("/api/flashcards/generate", {
      fileIds,
      title,
      numCards,
      linkedQuiz,
    });
    return res.data;
  },
  getAll: async () => {
    const res = await api.get("/api/flashcards");
    return res.data;
  },
  getById: async (id) => {
    const res = await api.get(`/api/flashcards/${id}`);
    return res.data;
  },
  deleteSet: async (id) => {
    const res = await api.delete(`/api/flashcards/${id}`);
    return res.data;
  },
};
