import api from "./internal";

// Get dashboard statistics
export const getDashboardStats = async (config = {}) => {
  const response = await api.get("/admin/dashboard", config);
  return response.data;
};

// Get sales analytics
export const getSalesAnalytics = async (
  period = "30d",
  config = {},
) => {
  const response = await api.get("/admin/analytics", {
    ...config,
    params: {
      ...config.params,
      period,
    },
  });

  return response.data;
};