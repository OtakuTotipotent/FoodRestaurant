import api from "./internal";

// Create order from cart
export const createOrder = async (data) => {
  const response = await api.post("/orders", data);
  return response.data;
};

// Get current user's orders
export const getMyOrders = async (params = {}) => {
  const response = await api.get("/orders/mine", { params });
  return response.data;
};

// Get one order
export const getOrderById = async (id) => {
  const response = await api.get(`/orders/${id}`);
  return response.data;
};

// Cancel an order
export const cancelOrder = async (id) => {
  const response = await api.patch(`/orders/${id}/cancel`);
  return response.data;
};

// Admin: get all orders
export const getAllOrders = async (params = {}) => {
  const response = await api.get("/orders", { params });
  return response.data;
};

// Admin: update order status
export const updateOrderStatus = async (id, status) => {
  const response = await api.patch(`/orders/${id}/status`, {
    status,
  });

  return response.data;
};