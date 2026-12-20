import { defineConfig } from "@playwright/test";

import baseConfig from "./playwright.config.js";

export default defineConfig({
  ...baseConfig,

  testDir: "./benchmarks",

  outputDir: "./performance-results",

  fullyParallel: false,

  workers: 1,

  retries: 0,

  timeout: 120000,

  reporter: [
    ["list"],

    [
      "html",
      {
        outputFolder: "performance-report",

        open: "never",
      },
    ],
  ],

  use: {
    ...baseConfig.use,

    trace: "off",

    screenshot: "off",

    video: "off",
  },

  webServer: {
    ...baseConfig.webServer,

    reuseExistingServer: false,
  },
});
