import { createSlice } from "@reduxjs/toolkit";

const STORAGE_KEY = "foodrest-favorites";

const loadFavorites = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved)
      ? [...new Set(saved.filter((item) => typeof item === "string"))]
      : [];
  } catch {
    return [];
  }
};

const favoritesSlice = createSlice({
  name: "favorites",
  initialState: { dishKeys: loadFavorites() },
  reducers: {
    toggleFavorite: (state, action) => {
      const key = String(action.payload || "");
      if (!key) return;
      const index = state.dishKeys.indexOf(key);
      if (index >= 0) state.dishKeys.splice(index, 1);
      else state.dishKeys.push(key);
    },
    removeFavorite: (state, action) => {
      state.dishKeys = state.dishKeys.filter((key) => key !== action.payload);
    },
    clearFavorites: (state) => {
      state.dishKeys = [];
    },
  },
});

export const { toggleFavorite, removeFavorite, clearFavorites } =
  favoritesSlice.actions;
export default favoritesSlice.reducer;
