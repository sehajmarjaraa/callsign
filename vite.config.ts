import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Relative base so the static build works on Vercel, Cloudflare Pages,
// GitHub Pages (project subpaths), and Hugging Face Spaces without changes.
export default defineConfig({
  base: "./",
  plugins: [react()],
});
