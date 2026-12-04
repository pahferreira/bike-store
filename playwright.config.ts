import { defineConfig, devices } from '@playwright/test';
import { origin, PORTS } from './e2e/devServers';

const baseURL = process.env.BASE_URL ?? origin(PORTS.shell);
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
          url: `${origin(PORTS.catalog)}/mf-manifest.json`,
          reuseExistingServer: !process.env.CI,
          timeout: 120_000,
        },
        {
          // A Catalog built to throw on render, for the Remote failure tests.
          command: 'bun run --cwd apps/catalog dev:broken',
          url: `${origin(PORTS.brokenCatalog)}/mf-manifest.json`,
          reuseExistingServer: !process.env.CI,
          timeout: 120_000,
        },
        {
          command: 'bun run --cwd apps/cart dev',
          url: `${origin(PORTS.cart)}/mf-manifest.json`,
          reuseExistingServer: !process.env.CI,
          timeout: 120_000,
        },
        {
          command: 'bun run --cwd apps/shell dev',
          url: origin(PORTS.shell),
          reuseExistingServer: !process.env.CI,
          timeout: 120_000,
        },
      ]
    : undefined,
});
