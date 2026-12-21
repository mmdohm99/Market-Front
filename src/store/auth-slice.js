import { createSlice } from "@reduxjs/toolkit";
import { api, createApiThunk } from "@/api/client";

export const registerUser = createApiThunk("auth/register", (form) => api.post("/auth/register", form));
export const loginUser = createApiThunk("auth/login", (form) => api.post("/auth/login", form));
export const logoutUser = createApiThunk("auth/logout", () => api.post("/auth/logout"));
export const checkAuth = createApiThunk("auth/check", () => api.get("/auth/check-auth"));

const authSlice = createSlice({
  name: "auth",
  initialState: { isAuthenticated: false, isLoading: true, user: null },
  reducers: {},
  extraReducers: (builder) => {
    const signedOut = (state) => {
      state.isLoading = false;
      state.user = null;
      state.isAuthenticated = false;
    };
    const signedIn = (state, action) => {
      state.isLoading = false;
      state.user = action.payload.user;
      state.isAuthenticated = Boolean(action.payload.user);
    };

    builder
      .addCase(checkAuth.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(checkAuth.fulfilled, signedIn)
      .addCase(checkAuth.rejected, signedOut)
      .addCase(loginUser.fulfilled, signedIn)
      .addCase(logoutUser.fulfilled, signedOut)
      // Even if the request fails, forget the user locally.
      .addCase(logoutUser.rejected, signedOut);
  },
});

export const selectAuth = (state) => state.auth;
export default authSlice.reducer;
