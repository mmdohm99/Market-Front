import axios from "axios";
import { createAsyncThunk } from "@reduxjs/toolkit";

export const API_URL = import.meta.env.VITE_API_URL;

/**
 * The one HTTP client for the app. Sends the auth cookie on every request and
 * has a sane timeout so a sleeping server never hangs the UI forever.
 */
export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  timeout: 20000,
});

/*
 * Global "something is loading" signal for the top progress bar.
 * Every request through `api` is counted while it is in flight.
 */
let inFlight = 0;
const listeners = new Set();
const emit = () => listeners.forEach((listener) => listener(inFlight));
export function subscribeLoading(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
export const getLoadingCount = () => inFlight;

api.interceptors.request.use((config) => {
  inFlight += 1;
  emit();
  return config;
});
const done = () => {
  inFlight = Math.max(0, inFlight - 1);
  emit();
};
api.interceptors.response.use(
  (response) => {
    done();
    return response;
  },
  (error) => {
    done();
    return Promise.reject(error);
  },
);

const MESSAGES = {
  en: {
    fallback: "Something went wrong. Please try again.",
    timeout: "The server is taking too long. Please try again.",
    offline: "You seem to be offline. Check your connection.",
  },
  ar: {
    fallback: "حدث خطأ ما. حاولي مرة أخرى.",
    timeout: "الخادم يستغرق وقتًا طويلًا. حاولي مرة أخرى.",
    offline: "يبدو أنك غير متصلة بالإنترنت. تحققي من الاتصال.",
  },
};
const currentLang = () => (document.documentElement.lang === "ar" ? "ar" : "en");

/** Turns any axios/server error into a message you can show to a shopper. */
export function getErrorMessage(error, fallback) {
  const m = MESSAGES[currentLang()];
  if (error?.response?.data?.message) return error.response.data.message;
  if (error?.code === "ECONNABORTED") return m.timeout;
  if (error?.message === "Network Error") return m.offline;
  return fallback || m.fallback;
}

// Lets the API answer in the visitor's language later (Accept-Language header).
api.interceptors.request.use((config) => {
  config.headers["Accept-Language"] = currentLang();
  return config;
});

/**
 * createAsyncThunk wrapper: returns response.data on success and
 * rejectWithValue(message) on failure, so components can do:
 *   dispatch(thunk(args)).unwrap().catch((message) => toast(...))
 */
export function createApiThunk(type, request) {
  return createAsyncThunk(type, async (arg, thunkApi) => {
    try {
      const response = await request(arg, thunkApi);
      return response?.data ?? response;
    } catch (error) {
      return thunkApi.rejectWithValue(getErrorMessage(error));
    }
  });
}
