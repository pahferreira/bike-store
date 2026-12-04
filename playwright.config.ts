import { defineConfig, devices } from '@playwright/test';

// BASE_URL points the e2e at a deployed Shell (e.g. the Shell's Zephyr URL).
// Without it, the test starts the local Shell and Catalog with the root `dev` command.
const baseURL = process.env.BASE_URL ?? 'http://localhost:3000';
const isLocal = !process.env.BASE_URL;

export default defineConfig({
  testDir: './e2e',
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  use: {
    baseURL,
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: isLocal
    ? {
        command: 'bun run dev',
        url: 'http://localhost:3001/mf-manifest.json',
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
      }
    : undefined,
});
