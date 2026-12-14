import api from "./internal";

// Get all food products
export const getAllProducts = async (
  params = {},
  config = {},
) => {
  const response = await api.get("/products", {
    ...config,
    params,
  });

  return response.data;
};

// Get one food product by ID
export const getProductById = async (id, config = {}) => {
  const response = await api.get(`/products/${id}`, config);
  return response.data;
};

// Create a food product
export const addNewProduct = async (data) => {
  const response = await api.post("/products", data, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
};

// Update a food product
export const editProduct = async (id, data) => {
  const response = await api.put(`/products/${id}`, data, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
};

// Delete a food product
export const deleteProduct = async (id, config = {}) => {
  const response = await api.delete(`/products/${id}`, config);
  return response.data;
};