import { defineConfig, devices } from "@playwright/test";

// Each isolated run shares one disposable credential with the fixture and its workers.
process.env.STORE_TEST_PASSWORD ??= crypto.randomUUID();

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
    // Login and checkout exercise private request bodies and session cookies.
    trace: "off",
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
