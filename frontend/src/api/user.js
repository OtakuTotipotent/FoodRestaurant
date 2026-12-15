import api from "./internal";

export const getMyProfile = async (config = {}) => {
  const response = await api.get("/auth/me", config);
  return response.data;
};

export const updateMyProfile = async (data) => {
  const response = await api.patch("/auth/me", data);
  return response.data;
};

export const changeMyPassword = async (data) => {
  const response = await api.patch("/auth/password", data);
  return response.data;
};
