import { defineConfig, devices } from '@playwright/test';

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
    ? [
        {
          command: 'bun run --cwd apps/catalog dev',
          url: 'http://localhost:3001/mf-manifest.json',
          reuseExistingServer: !process.env.CI,
          timeout: 120_000,
        },
        {
          // A Catalog built to throw on render, for the Remote failure tests.
          command: 'bun run --cwd apps/catalog dev:broken',
          url: 'http://localhost:3011/mf-manifest.json',
          reuseExistingServer: !process.env.CI,
          timeout: 120_000,
        },
        {
          command: 'bun run --cwd apps/cart dev',
          url: 'http://localhost:3002/mf-manifest.json',
          reuseExistingServer: !process.env.CI,
          timeout: 120_000,
        },
        {
          command: 'bun run --cwd apps/shell dev',
          url: 'http://localhost:3000',
          reuseExistingServer: !process.env.CI,
          timeout: 120_000,
        },
      ]
    : undefined,
});
