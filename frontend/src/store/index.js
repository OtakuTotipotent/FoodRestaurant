import { configureStore } from "@reduxjs/toolkit";

import user from "./userSlice";
import cart from "./cartSlice";

const store = configureStore({
  reducer: {
    user,
    cart,
  },
});

// Persist cart changes outside Redux reducers
if (typeof window !== "undefined") {
  let previousCart = JSON.stringify(store.getState().cart.items);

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
  });
}

export default store;