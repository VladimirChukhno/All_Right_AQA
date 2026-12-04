import { defineConfig, devices } from "@playwright/test";
import { env } from "./src/config/env";

const isCI = !!process.env.CI;

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  workers: isCI ? 2 : undefined,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [
    ["list"],
    ["html", { open: "never", outputFolder: "playwright-report" }],
    ["junit", { outputFile: "test-results/junit.xml" }],
  ],
  use: {
    actionTimeout: 15_000,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
  projects: [
    {
      name: "ui",
      testDir: "./tests/ui",
      use: { ...devices["Desktop Chrome"], baseURL: env.ui.baseUrl, testIdAttribute: "data-test" },
    },
    {
      name: "api",
      testDir: "./tests/api",
      use: {
        baseURL: env.api.baseUrl,
        extraHTTPHeaders: { Accept: "application/json", "Content-Type": "application/json" },
      },
    },
    {
      name: "generated",
      testDir: "./tests/generated",
      use: { ...devices["Desktop Chrome"], baseURL: env.ui.baseUrl, testIdAttribute: "data-test" },
    },
  ],
});
