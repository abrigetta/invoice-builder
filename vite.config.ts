import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./" lets the built site work on GitHub Pages, Netlify or Vercel without extra setup
export default defineConfig({
  plugins: [react()],
  base: "./",
});
