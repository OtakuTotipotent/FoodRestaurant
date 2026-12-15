import api from "./internal";

export const createOrder = async (data) => {
  const response = await api.post("/orders", data);
  return response.data;
};

export const getMyOrders = async (params = {}, config = {}) => {
  const response = await api.get("/orders/mine", { ...config, params });
  return response.data;
};

export const getOrderById = async (id, config = {}) => {
  const response = await api.get(`/orders/${id}`, config);
  return response.data;
};

export const getGuestOrder = async (orderNumber, phone, config = {}) => {
  const response = await api.get("/orders/track", {
    ...config,
    params: { orderNumber, phone },
  });
  return response.data;
};

export const getPaymentStatus = async (tracker, config = {}) => {
  const response = await api.get("/orders/payment/status", {
    ...config,
    params: { tracker },
  });
  return response.data;
};

export const retryOrderPayment = async (orderNumber, phone) => {
  const response = await api.post(
    `/orders/${encodeURIComponent(orderNumber)}/payment`,
    { phone },
  );
  return response.data;
};

export const cancelOrder = async (id) => {
  const response = await api.patch(`/orders/${id}/cancel`);
  return response.data;
};

export const getAllOrders = async (params = {}, config = {}) => {
  const response = await api.get("/orders", { ...config, params });
  return response.data;
};

export const updateOrderStatus = async (id, status) => {
  const response = await api.patch(`/orders/${id}/status`, { status });
  return response.data;
};
