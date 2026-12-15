import { configureStore } from "@reduxjs/toolkit";

import user from "./userSlice";
import cart from "./cartSlice";
import favorites from "./favoritesSlice";

const store = configureStore({
  reducer: {
    user,
    cart,
    favorites,
  },
});

// Persist cart changes outside Redux reducers
if (typeof window !== "undefined") {
  let previousCart = JSON.stringify(store.getState().cart.items);
  let previousFavorites = JSON.stringify(store.getState().favorites.dishKeys);

  store.subscribe(() => {
    const currentCart = JSON.stringify(store.getState().cart.items);

    if (currentCart !== previousCart) {
      previousCart = currentCart;
      try {
        localStorage.setItem("foodrest-cart", currentCart);
      } catch (error) {
        console.error("Unable to persist shopping cart:", error);
      }
    }

    const currentFavorites = JSON.stringify(
      store.getState().favorites.dishKeys,
    );
    if (currentFavorites !== previousFavorites) {
      previousFavorites = currentFavorites;
      try {
        localStorage.setItem("foodrest-favorites", currentFavorites);
      } catch (error) {
        console.error("Unable to persist favorites:", error);
      }
    }
  });
}

export default store;
