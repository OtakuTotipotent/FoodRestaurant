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

// Prevent simultaneous refresh requests
let refreshPromise = null;

// Restore or refresh session
export const refreshSession = () => {
  if (!refreshPromise) {
    refreshPromise = api
      .get("/auth/refresh")
      .then((response) => response.data)
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
};