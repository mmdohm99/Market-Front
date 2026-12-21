import { createSlice } from "@reduxjs/toolkit";
import { api, createApiThunk } from "@/api/client";
import { clearGuestCart, getGuestCartItems, setGuestCartItems } from "@/lib/guest-cart";
import { effectivePrice } from "@/lib/format";

/**
 * One cart for guests and signed-in shoppers.
 * Guests: stored in localStorage. Signed in: stored on the server
 * (the server reads the user from the session cookie — no userId in URLs).
 */
const isSignedIn = (getState) => Boolean(getState().auth.user?.id);
const asResponse = (items) => ({ data: { items } });

function updateGuest(mutator) {
  const items = mutator(getGuestCartItems());
  setGuestCartItems(items);
  return asResponse(items);
}

export const fetchCart = createApiThunk("cart/fetch", (_, { getState }) =>
  isSignedIn(getState) ? api.get("/shop/cart/get") : asResponse(getGuestCartItems()),
);

export const addToCart = createApiThunk("cart/add", ({ product, quantity = 1 }, { getState }) => {
  if (isSignedIn(getState)) return api.post("/shop/cart/add", { productId: product._id, quantity });

  return updateGuest((items) => {
    const existing = items.find((item) => item.productId === product._id);
    const nextQty = (existing?.quantity || 0) + quantity;
    if (product.totalStock !== undefined && nextQty > product.totalStock) {
      throw { response: { data: { message: `Only ${product.totalStock} of "${product.title}" available` } } };
    }
    if (existing) {
      existing.quantity = nextQty;
      existing.totalStock = product.totalStock;
      return items;
    }
    return [
      ...items,
      {
        productId: product._id,
        title: product.title,
        image: product.image,
        price: product.price,
        salePrice: product.salePrice || 0,
        totalStock: product.totalStock,
        quantity,
      },
    ];
  });
});

export const updateCartQuantity = createApiThunk("cart/update", ({ productId, quantity }, { getState }) => {
  if (isSignedIn(getState)) return api.put("/shop/cart/update-cart", { productId, quantity });
  return updateGuest((items) =>
    items.map((item) => (item.productId === productId ? { ...item, quantity } : item)),
  );
});

export const removeFromCart = createApiThunk("cart/remove", (productId, { getState }) => {
  if (isSignedIn(getState)) return api.delete(`/shop/cart/${productId}`);
  return updateGuest((items) => items.filter((item) => item.productId !== productId));
});

/** After sign-in: send the guest cart in ONE request, then clear it locally. */
export const mergeGuestCart = createApiThunk("cart/merge", async () => {
  const items = getGuestCartItems();
  if (!items.length) return api.get("/shop/cart/get");
  const response = await api.post("/shop/cart/merge", {
    items: items.map(({ productId, quantity }) => ({ productId, quantity })),
  });
  clearGuestCart();
  return response;
});

const cartSlice = createSlice({
  name: "cart",
  initialState: { items: getGuestCartItems(), isLoading: false, isOpen: false },
  reducers: {
    clearCart: (state) => {
      state.items = [];
      clearGuestCart();
    },
    setCartOpen: (state, action) => {
      state.isOpen = action.payload;
    },
  },
  extraReducers: (builder) => {
    for (const thunk of [fetchCart, addToCart, updateCartQuantity, removeFromCart, mergeGuestCart]) {
      builder
        .addCase(thunk.pending, (state) => {
          state.isLoading = true;
        })
        .addCase(thunk.fulfilled, (state, action) => {
          state.isLoading = false;
          state.items = action.payload?.data?.items || [];
        })
        .addCase(thunk.rejected, (state) => {
          state.isLoading = false;
        });
    }
  },
});

export const { clearCart, setCartOpen } = cartSlice.actions;

export const selectCartItems = (state) => state.cart.items;
export const selectCartCount = (state) => state.cart.items.reduce((sum, item) => sum + item.quantity, 0);
export const selectCartSubtotal = (state) =>
  state.cart.items.reduce((sum, item) => sum + effectivePrice(item) * item.quantity, 0);

export default cartSlice.reducer;
