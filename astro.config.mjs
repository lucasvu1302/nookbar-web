import { fileURLToPath } from "node:url";
import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: process.env.PUBLIC_SITE_URL ?? "https://nookbar.lucasvu.io.vn",
  output: "static",
  trailingSlash: "never",
  build: {
    format: "directory",
  },
  integrations: [react()],
  // Each page carries its Content-Security-Policy (R3, D2 of SPEC-WEB-2026-11-28-001): scripts only from the site,
  // with hashes of Astro's own inline scripts; styles from the site and inline, since the islands set style
  // attributes no hash can cover; no plugins; base URLs only from the site. Images, fonts and connections stay open.
  security: {
    csp: {
      directives: ["object-src 'none'", "base-uri 'self'"],
      styleDirective: { resources: ["'self'", "'unsafe-inline'"] },
    },
  },
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
      },
    },
  },
});
