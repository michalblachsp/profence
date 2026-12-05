import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  output: "static",
  devToolbar: { enabled: false },
  site: process.env.SEO_SITE_URL || "http://localhost:4321",
  trailingSlash: "never",
  compressHTML: true,
  build: { inlineStylesheets: "never" },
  vite: { plugins: [tailwindcss()] },
});
