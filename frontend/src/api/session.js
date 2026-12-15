import axios from "axios";

import store from "../store/index";
import { setUser, resetUser } from "../store/userSlice";

// Separate Axios instance: no response interceptor attached
const refreshClient = axios.create({
  baseURL: import.meta.env.VITE_INTERNAL_API_URL,
  withCredentials: true,
  headers: {
    Accept: "application/json",
  },
});

// Share one refresh request between simultaneous API failures
let refreshPromise = null;

export const refreshSession = () => {
  if (!refreshPromise) {
    refreshPromise = refreshClient
      .get("/auth/refresh")
      .then((response) => {
        const data = response.data;

        // Validate backend response
        if (!data?.auth || !data?.user) {
          store.dispatch(resetUser());
          throw new Error("Invalid authentication response.");
        }

        // Update the complete user DTO
        store.dispatch(
          setUser({
            ...data.user,
            auth: true,
          }),
        );

        return data;
      })
      .catch((error) => {
        // An invalid or expired refresh token means the
        // authentication session is no longer valid.
        if (error.response?.status === 401) {
          store.dispatch(resetUser());
        }

        throw error;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
};
