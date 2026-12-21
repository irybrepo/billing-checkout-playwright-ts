import { defineConfig, devices } from "@playwright/test";

const browserChannel = process.env.CI ? undefined : "chrome";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: process.env.BASE_URL ?? "https://saucedemo.com",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: process.env.CI ? "retain-on-failure" : "off",
    actionTimeout: 10000,
    navigationTimeout: 15000,
  },
  projects: [
    {
      name: "setup",
      testMatch: /.*\.setup\.ts/,
      use: { ...devices["Desktop Chrome"], channel: browserChannel },
    },
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"], channel: browserChannel },
      dependencies: ["setup"],
    },
  ],
});
