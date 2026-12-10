import { createSlice } from "@reduxjs/toolkit";

const STORAGE_KEY = "foodrest-cart";

// Restore the cart from localStorage
const loadCart = () => {
  try {
    const savedCart = localStorage.getItem(STORAGE_KEY);
    const parsedCart = JSON.parse(savedCart || "[]");

    return Array.isArray(parsedCart)
      ? parsedCart.filter(
        (item) =>
          item?.productId &&
          Number.isInteger(item.quantity) &&
          item.quantity > 0,
      )
      : [];
  } catch {
    return [];
  }
};

const initialState = {
  items: loadCart(),
};

const cartSlice = createSlice({
  name: "cart",
  initialState,

  reducers: {
    addToCart: (state, action) => {
      const product = action.payload;

      const stock = Math.max(
        0,
        Math.floor(Number(product.stock) || 0),
      );

      if (!product.productId || stock === 0) return;

      const requestedQuantity = Math.max(
        1,
        Math.floor(Number(product.quantity) || 1),
      );

      const existingItem = state.items.find(
        (item) => item.productId === product.productId,
      );

      if (existingItem) {
        existingItem.stock = stock;
        existingItem.quantity = Math.min(
          existingItem.quantity + requestedQuantity,
          stock,
        );
      } else {
        state.items.push({
          productId: product.productId,
          title: product.title,
          category: product.category,
          size: product.size,
          price: Number(product.price),
          image: product.image,
          stock,
          quantity: Math.min(requestedQuantity, stock),
        });
      }
    },

    setCartItemQuantity: (state, action) => {
      const { productId, quantity } = action.payload;

      const item = state.items.find(
        (entry) => entry.productId === productId,
      );

      if (!item) return;

      item.quantity = Math.min(
        Math.max(1, Math.floor(Number(quantity) || 1)),
        item.stock,
      );
    },

    removeFromCart: (state, action) => {
      state.items = state.items.filter(
        (item) => item.productId !== action.payload,
      );
    },

    clearCart: (state) => {
      state.items = [];
    },
  },
});

export const {
  addToCart,
  setCartItemQuantity,
  removeFromCart,
  clearCart,
} = cartSlice.actions;

export default cartSlice.reducer;