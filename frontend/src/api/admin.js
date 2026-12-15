import api from "./internal";

export const getDashboardStats = async (config = {}) => {
  const response = await api.get("/admin/dashboard", config);
  return response.data;
};

export const getSalesAnalytics = async (period = "30d", config = {}) => {
  const response = await api.get("/admin/analytics", {
    ...config,
    params: { ...config.params, period },
  });
  return response.data;
};

export const getCustomers = async (params = {}, config = {}) => {
  const response = await api.get("/admin/customers", { ...config, params });
  return response.data;
};

export const getCustomerById = async (id, config = {}) => {
  const response = await api.get(`/admin/customers/${id}`, config);
  return response.data;
};

export const updateCustomerStatus = async (id, isActive) => {
  const response = await api.patch(`/admin/customers/${id}/status`, {
    isActive,
  });
  return response.data;
};

export const getInventoryMovements = async (params = {}, config = {}) => {
  const response = await api.get("/admin/inventory/movements", {
    ...config,
    params,
  });
  return response.data;
};

export const adjustInventoryStock = async (productId, data) => {
  const response = await api.post(`/admin/inventory/${productId}/adjust`, data);
  return response.data;
};

export const getAdminSettings = async (config = {}) => {
  const response = await api.get("/admin/settings", config);
  return response.data;
};

export const updateAdminSettings = async (settings) => {
  const response = await api.patch("/admin/settings", settings);
  return response.data;
};
