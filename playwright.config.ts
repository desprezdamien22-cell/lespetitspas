import { loadEnvConfig } from "@next/env";
import { defineConfig, devices } from "@playwright/test";

loadEnvConfig(process.cwd());

const requiredVariables = [
  "E2E_STAFF_EMAIL",
  "E2E_STAFF_PASSWORD",
  "E2E_PARENT1_EMAIL",
  "E2E_PARENT1_PASSWORD",
  "E2E_PARENT2_EMAIL",
  "E2E_PARENT2_PASSWORD",
] as const;
const missingVariables = requiredVariables.filter((name) => !process.env[name]);

if (missingVariables.length > 0) {
  throw new Error(
    `Missing required Playwright environment variables: ${missingVariables.join(", ")}`,
  );
}

const baseURL = "http://localhost:3000";

export default defineConfig({
  testDir: "./tests/e2e",
  testMatch: "**/*.spec.ts",
  fullyParallel: false,
  workers: 1,
  reporter: "list",
  use: {
    ...devices["Desktop Chrome"],
    baseURL,
    trace: "retain-on-failure",
  },
  webServer: {
    command: "pnpm dev",
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: {
      NEXT_TELEMETRY_DISABLED: "1",
      RESEND_API_KEY: "",
      RESEND_FROM_EMAIL: "",
    },
  },
});
