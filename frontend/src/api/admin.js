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

// Customer management
export const getCustomers = async (params = {}, config = {}) => {
  const response = await api.get("/admin/customers", {
    ...config,
    params,
  });

  return response.data;
};

export const getCustomerById = async (id, config = {}) => {
  const response = await api.get(`/admin/customers/${id}`, config);
  return response.data;
};

export const updateCustomerStatus = async (id, isActive) => {
  const response = await api.patch(
    `/admin/customers/${id}/status`,
    { isActive },
  );

  return response.data;
};