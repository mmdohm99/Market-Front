import path from "path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
  // Same URLs as production (vercel.json): /sitemap.xml and /robots.txt come from the API.
  server: {
    proxy: {
      "/sitemap.xml": { target: "http://localhost:5000", rewrite: () => "/api/seo/sitemap.xml" },
      "/robots.txt": { target: "http://localhost:5000", rewrite: () => "/api/seo/robots.txt" },
    },
  },
  build: {
    target: "es2020",
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        // Long-lived vendor chunks: they change rarely, so browsers keep them cached
        // across deploys while app code updates.
        manualChunks: {
          react: ["react", "react-dom", "react-router-dom"],
          state: ["@reduxjs/toolkit", "react-redux", "axios"],
          radix: [
            "@radix-ui/react-dialog",
            "@radix-ui/react-dropdown-menu",
            "@radix-ui/react-select",
            "@radix-ui/react-tabs",
            "@radix-ui/react-toast",
            "@radix-ui/react-checkbox",
          ],
        },
      },
    },
  },
});
