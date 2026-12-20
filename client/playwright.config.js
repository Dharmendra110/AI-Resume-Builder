import { defineConfig, devices } from "@playwright/test";

const baseURL = process.env.E2E_BASE_URL || "http://127.0.0.1:4173";

const isolated = process.env.E2E_ISOLATED === "true";

export default defineConfig({
  testDir: "./e2e",

  fullyParallel: false,

  workers: 1,

  retries: process.env.CI ? 1 : 0,

  timeout: 60000,

  expect: {
    timeout: 10000,
  },

  reporter: [
    ["list"],

    [
      "html",
      {
        open: "never",
      },
    ],
  ],

  use: {
    baseURL,

    trace: "retain-on-failure",

    screenshot: "only-on-failure",

    video: "retain-on-failure",
  },

  projects: [
    {
      name: "chromium",

      use: {
        ...devices["Desktop Chrome"],

        viewport: {
          width: 1440,

          height: 900,
        },
      },
    },
  ],

  webServer: {
    command: isolated
      ? "npm run preview -- --host 127.0.0.1 --port 4173 --strictPort --outDir dist-isolated"
      : "npm run preview -- --host 127.0.0.1 --port 4173 --strictPort",

    url: baseURL,

    reuseExistingServer: !process.env.CI && !isolated,

    timeout: 30000,
  },
});
