import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import { productionOrigin } from "./src/lib/site-config.mjs";

export default defineConfig({
  output: "static",
  devToolbar: { enabled: false },
  site: process.env.SEO_SITE_URL || productionOrigin,
  trailingSlash: "never",
  compressHTML: true,
  build: { inlineStylesheets: "never" },
  vite: { plugins: [tailwindcss()] },
});
