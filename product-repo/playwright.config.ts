import { defineConfig, devices } from "@playwright/test";
import sharedConfig from "./tools/playwright-shared/playwright.config";

export default defineConfig({
  ...sharedConfig,
  testDir: "./tests/e2e",

  use: {
    ...sharedConfig.use,
    baseURL: process.env.BASE_URL || "http://localhost:4000",
  },

  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "firefox",
      use: { ...devices["Desktop Firefox"] },
    },
  ],
});
