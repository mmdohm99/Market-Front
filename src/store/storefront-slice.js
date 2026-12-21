import { createSlice } from "@reduxjs/toolkit";
import { api, createApiThunk } from "@/api/client";

/**
 * Everything the shop chrome needs (categories, brands, banners, hero images,
 * social links, announcement) from ONE cached endpoint, loaded once per visit.
 */
// `fresh` skips the browser HTTP cache (used right after an admin edits settings).
export const fetchStorefront = createApiThunk("storefront/fetch", (fresh) =>
  api.get("/common/storefront", { params: fresh ? { t: Date.now() } : undefined }),
);

const initialState = {
  categories: [],
  brands: [],
  banners: [],
  features: [],
  socialLinks: [],
  announcement: null,
  status: "idle",
};

const storefrontSlice = createSlice({
  name: "storefront",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchStorefront.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchStorefront.fulfilled, (state, action) => ({
        ...state,
        ...action.payload.data,
        status: "ready",
      }))
      .addCase(fetchStorefront.rejected, (state) => {
        state.status = "error";
      });
  },
});

/** Dispatch once from the shop layout; refetches only when forced. */
export const ensureStorefront = (force = false) => (dispatch, getState) => {
  const { status } = getState().storefront;
  if (force || status === "idle" || status === "error") return dispatch(fetchStorefront(force));
  return null;
};

export default storefrontSlice.reducer;
