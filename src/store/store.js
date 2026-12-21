import { configureStore } from "@reduxjs/toolkit";
import auth from "./auth-slice";
import cart from "./cart-slice";
import storefront from "./storefront-slice";

/**
 * Redux holds only truly global state: who is signed in, the cart, and the
 * storefront settings. Page data (products, orders, dashboards) is fetched
 * with the cached `useQuery` hook instead of a slice per screen.
 */
const store = configureStore({
  reducer: { auth, cart, storefront },
});

export default store;
