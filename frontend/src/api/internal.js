import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_INTERNAL_API_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  }
})

// Sign In API
export const signin = async (data) => {

  try {
    const response = await api.post("/auth/signin", data);

    return response;
  }
  catch (error) {
    return error;
  }
}

// Sign Up API
export const signup = async (data) => {
  try {
    const response = await api.post("/auth/signup", data);

    return response;
  }
  catch (error) {
    return error;
  }
}

// Sign Out API
export const signout = async () => {
  try {
    const response = await api.post("/auth/signout");

    return response;
  } catch (error) {
    return error;
  }
}