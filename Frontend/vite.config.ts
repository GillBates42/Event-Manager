import path from "path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
// Use vitest's defineConfig so the `test` field is correctly typed
import { defineConfig } from "vite";
import { devtools } from "@tanstack/devtools-vite";

// <https://vite.dev/config/>
export default defineConfig({
  plugins: [react(), devtools(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});

