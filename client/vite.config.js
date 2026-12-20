import { defineConfig, loadEnv } from "vite";

import react from "@vitejs/plugin-react";

import tailwindcss from "@tailwindcss/vite";

import { seoAssetsPlugin } from "./scripts/seoAssets.js";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");

  const isolated = process.env.E2E_ISOLATED === "true";

  if (
    isolated &&
    (!process.env.VITE_API_URL ||
      process.env.E2E_API_URL !== `${process.env.VITE_API_URL}/api/v1`)
  ) {
    throw new Error("Invalid isolated API configuration.");
  }

  return {
    plugins: [react(), tailwindcss(), seoAssetsPlugin(env.VITE_SITE_URL)],

    server: {
      port: 5173,

      strictPort: true,
    },

    build: {
      target: "es2022",

      sourcemap: false,

      manifest: true,

      outDir: isolated ? "dist-isolated" : "dist",

      emptyOutDir: true,
    },
  };
});
