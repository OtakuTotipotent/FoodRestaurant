import api from "./internal";

// Sign up
export const signup = async (data) => {
  const response = await api.post("/auth/signup", data);
  return response.data;
};

// Sign in
export const signin = async (data) => {
  const response = await api.post("/auth/signin", data);
  return response.data;
};

// Sign out
export const signout = async () => {
  const response = await api.post("/auth/signout");
  return response.data;
};

// Refresh authentication session
export const refreshSession = async () => {
  const response = await api.get("/auth/refresh");
  return response.data;
};