import api from "./api";

export const reviewCode = async (code) => {
  const response = await api.post("/review", { code });
  return response.data;
};
