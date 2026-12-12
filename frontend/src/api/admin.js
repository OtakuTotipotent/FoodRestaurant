import api from "./internal";

// Get dashboard statistics
export const getDashboardStats = async (config = {}) => {
  const response = await api.get("/admin/dashboard", config);
  return response.data;
};