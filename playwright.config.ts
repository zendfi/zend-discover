import { defineConfig } from "@playwright/test";

const env = {
  ZEND_API: "http://localhost:4010",
  NEXT_PUBLIC_APP_URL: "http://localhost:4010",
  NEXT_PUBLIC_SITE_URL: "http://localhost:3000",
};

// The tests run against Zend's mock store API (scripts/mock-api.mjs) so they need no backend.
// In CI the site is built first (`npm run build` with the same env), then started here.
export default defineConfig({
  testDir: "e2e",
  timeout: 60_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: {
    baseURL: "http://localhost:3000",
    launchOptions: process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH, args: ["--no-sandbox"] } : { args: ["--no-sandbox"] },
  },
  projects: [
    { name: "phone", use: { viewport: { width: 390, height: 844 }, hasTouch: true } },
    { name: "desktop", use: { viewport: { width: 1280, height: 800 } } },
  ],
  webServer: [
    {
      command: "node scripts/mock-api.mjs 4010",
      url: "http://localhost:4010/api/zend/v2/store/home",
      reuseExistingServer: true,
    },
    {
      command: process.env.CI ? "npm run start" : "npm run dev",
      url: "http://localhost:3000",
      env,
      reuseExistingServer: true,
      timeout: 120_000,
    },
  ],
});
