import { defineConfig, devices } from "@playwright/test";

const store = "http://127.0.0.1:4310";
const api = "http://127.0.0.1:4311/api/v1";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: false,
  workers: 1,
  use: {
    ...devices["Desktop Chrome"],
    channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
    baseURL: store,
    trace: "retain-on-failure",
  },
  webServer: [
    { command: "node tests/fixture-api.mjs", url: `${api}/health`, timeout: 10_000 },
    {
      command: "npm run start -- --hostname 127.0.0.1 --port 4310",
      url: `${store}/about-us`,
      env: { SITE_URL: store, API_BASE_URL: api, API_TIMEOUT_MS: "1500" },
      timeout: 30_000,
    },
  ],
});
