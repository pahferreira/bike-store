import { expect, type Page, test } from '@playwright/test';

// Each Remote fails on its own: the Shell keeps working around it.
// "Stopping a dev server" is simulated by failing every request to that Remote's origin,
// so the tests do not depend on killing processes.

const CATALOG_ORIGIN = 'http://localhost:3001';
const CART_ORIGIN = 'http://localhost:3002';
// A second Catalog dev server, built to throw on render (see README, "Breaking a Remote").
const BROKEN_CATALOG_ORIGIN = 'http://localhost:3011';

const isLocal = !process.env.BASE_URL;

async function takeDown(page: Page, origin: string) {
  await page.route(`${origin}/**`, (route) => route.abort('connectionrefused'));
}

async function bringBack(page: Page, origin: string) {
  await page.unroute(`${origin}/**`);
}

test.describe('Remote failures', () => {
  test.skip(!isLocal, 'Simulates stopped dev servers, so it only runs against the local stack');

  test('the Catalog being down shows a fallback, and retry recovers once it is back', async ({ page }) => {
    await takeDown(page, CATALOG_ORIGIN);
    await page.goto('/');

    const fallback = page.getByRole('alert').filter({ hasText: 'Catalog unavailable' });
    await expect(fallback).toBeVisible();
    await expect(page.getByRole('banner')).toContainText('Spoke & Chain');
    await expect(page.getByRole('banner').getByRole('button', { name: /^Cart/ })).toBeVisible();

    // Still down: retrying keeps the fallback.
    await fallback.getByRole('button', { name: 'Retry' }).click();
    await expect(fallback).toBeVisible();

    await bringBack(page, CATALOG_ORIGIN);
    await fallback.getByRole('button', { name: 'Retry' }).click();

    const catalog = page.getByRole('region', { name: 'Catalog' });
    await expect(catalog.getByRole('listitem').first()).toBeVisible();
    await expect(fallback).toBeHidden();
  });

  test('the Cart being down hides the Cart widget, and the Catalog still works', async ({ page }) => {
    await takeDown(page, CART_ORIGIN);
    await page.goto('/');

    const catalog = page.getByRole('region', { name: 'Catalog' });
    const aero = catalog.getByRole('listitem').filter({ hasText: 'Aero R1' });
    await expect(aero).toBeVisible();
    await aero.getByRole('button', { name: 'Add to Cart' }).click();

    const banner = page.getByRole('banner');
    await expect(banner).toContainText('Spoke & Chain');
    await expect(banner.getByRole('button', { name: /^Cart/ })).toHaveCount(0);
    await expect(page.getByRole('alert')).toHaveCount(0);
  });

  test('a Catalog build that throws on render shows the fallback instead of a blank page', async ({ page }) => {
    // Serve the broken Catalog build in place of the healthy one.
    await page.route(`${CATALOG_ORIGIN}/**`, async (route) => {
      const url = route.request().url().replace(CATALOG_ORIGIN, BROKEN_CATALOG_ORIGIN);
      await route.fulfill({ response: await route.fetch({ url }) });
    });
    await page.goto('/');

    await expect(page.getByRole('alert').filter({ hasText: 'Catalog unavailable' })).toBeVisible();
    await expect(page.getByRole('banner')).toContainText('Spoke & Chain');
    await expect(page.getByRole('banner').getByRole('button', { name: /^Cart/ })).toBeVisible();
    await expect(page.getByRole('contentinfo', { name: 'Build Info' })).toBeVisible();
  });
});
