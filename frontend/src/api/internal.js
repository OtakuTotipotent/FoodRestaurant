import axios from "axios";

import store from "../store/index";
import { resetUser } from "../store/userSlice";
import { refreshSession } from "./session";

// Main API instance
const api = axios.create({
  baseURL: import.meta.env.VITE_INTERNAL_API_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Authentication endpoints that must not trigger
// automatic access-token renewal.
const AUTH_ENDPOINTS = [
  "/auth/signup",
  "/auth/signin",
  "/auth/signout",
  "/auth/refresh",
];

const isAuthEndpoint = (url = "") => {
  const requestPath = url.split("?")[0];

  return AUTH_ENDPOINTS.some((endpoint) =>
    requestPath.endsWith(endpoint),
  );
};

// Response interceptor
api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    // Only handle HTTP 401 responses
    if (
      error.response?.status !== 401 ||
      !originalRequest
    ) {
      return Promise.reject(error);
    }

    // Never refresh authentication endpoints
    if (isAuthEndpoint(originalRequest.url)) {
      return Promise.reject(error);
    }

    // The original request has already been retried.
    // Avoid an infinite retry loop.
    if (originalRequest._retry) {
      store.dispatch(resetUser());
      return Promise.reject(error);
    }

    // Mark this request as retried
    originalRequest._retry = true;

    try {
      // Restore/renew the authentication session
      await refreshSession();

      // Retry the original request with the new cookies
      return api(originalRequest);
    } catch (refreshError) {
      return Promise.reject(refreshError);
    }
  },
);

export default api;