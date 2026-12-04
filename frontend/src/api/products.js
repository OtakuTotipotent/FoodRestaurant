import api from "./internal";

// Get all food products
export const getAllProducts = async () => {
  const response = await api.get("/products");
  return response.data;
};

// Get one food product
export const getProductById = async (id) => {
  const response = await api.get(`/products/${id}`);
  return response.data;
};

// Create a food product
export const addNewProduct = async (data) => {
  const response = await api.post("/products", data);
  return response.data;
};

// Update a food product
export const editProduct = async (id, data) => {
  const response = await api.put(`/products/${id}`, data);
  return response.data;
};

// Delete a food product
export const deleteProduct = async (id) => {
  const response = await api.delete(`/products/${id}`);
  return response.data;
};