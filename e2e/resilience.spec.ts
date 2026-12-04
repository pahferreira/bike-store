import { expect, type Page, test } from '@playwright/test';
import { origin, PORTS } from './devServers';

// Each Remote fails on its own: the Shell keeps working around it.
// "Stopping a dev server" is simulated by failing every request to that Remote's origin,
// so the tests do not depend on killing processes.

const CATALOG_ORIGIN = origin(PORTS.catalog);
const CART_ORIGIN = origin(PORTS.cart);
const BROKEN_CATALOG_ORIGIN = origin(PORTS.brokenCatalog);

const isLocal = !process.env.BASE_URL;

async function takeDown(page: Page, remoteOrigin: string) {
  await page.route(`${remoteOrigin}/**`, (route) => route.abort('connectionrefused'));
}

/** Serves the Catalog build that throws on render in place of the healthy one. */
async function breakCatalog(page: Page) {
  await page.route(`${CATALOG_ORIGIN}/**`, async (route) => {
    const url = route.request().url().replace(CATALOG_ORIGIN, BROKEN_CATALOG_ORIGIN);
    await route.fulfill({ response: await route.fetch({ url }) });
  });
}

async function restore(page: Page, remoteOrigin: string) {
  await page.unroute(`${remoteOrigin}/**`);
}

const catalogFallback = (page: Page) => page.getByRole('alert').filter({ hasText: 'Catalog unavailable' });
const catalogBikes = (page: Page) => page.getByRole('region', { name: 'Catalog' }).getByRole('listitem');

/** The Shell's own frame is still there: header with the Cart, and the Build Info footer. */
async function expectShellIntact(page: Page, { cart = true } = {}) {
  const banner = page.getByRole('banner');
  await expect(banner).toContainText('Spoke & Chain');
  await expect(banner.getByRole('button', { name: /^Cart/ })).toHaveCount(cart ? 1 : 0);
  await expect(page.getByRole('contentinfo', { name: 'Build Info' })).toBeVisible();
}

test.describe('Remote failures', () => {
  test.skip(!isLocal, 'Simulates stopped dev servers, so it only runs against the local stack');

  test('the Catalog being down shows a fallback, and retry recovers once it is back', async ({ page }) => {
    await takeDown(page, CATALOG_ORIGIN);
    await page.goto('/');

    const fallback = catalogFallback(page);
    await expect(fallback).toBeVisible();
    await expectShellIntact(page);

    // Still down: retrying keeps the fallback.
    await fallback.getByRole('button', { name: 'Retry' }).click();
    await expect(fallback).toBeVisible();

    await restore(page, CATALOG_ORIGIN);
    await fallback.getByRole('button', { name: 'Retry' }).click();

    await expect(catalogBikes(page).first()).toBeVisible();
    await expect(fallback).toBeHidden();
  });

  test('the Cart being down hides the Cart widget, and the Catalog still works', async ({ page }) => {
    const crashes: Error[] = [];
    page.on('pageerror', (error) => crashes.push(error));
    await takeDown(page, CART_ORIGIN);
    await page.goto('/');

    const aero = catalogBikes(page).filter({ hasText: 'Aero R1' });
    await expect(aero).toBeVisible();
    await expectShellIntact(page, { cart: false });

    // Adding to a Cart that isn't there is a no-op: nothing breaks and the Catalog stays usable.
    await aero.getByRole('button', { name: 'Add to Cart' }).click();
    await aero.getByRole('button', { name: 'Add to Cart' }).click();

    await expect(page.getByRole('alert')).toHaveCount(0);
    await expect(aero.getByRole('button', { name: 'Add to Cart' })).toBeEnabled();
    expect(await catalogBikes(page).count()).toBeGreaterThan(1);
    await expectShellIntact(page, { cart: false });
    expect(crashes).toEqual([]);
  });

  test('a Catalog build that throws on render shows the fallback instead of a blank page', async ({ page }) => {
    await breakCatalog(page);
    await page.goto('/');

    await expect(catalogFallback(page)).toBeVisible();
    await expectShellIntact(page);
  });

  test('retry after a render error picks up a fixed Catalog', async ({ page }) => {
    await breakCatalog(page);
    await page.goto('/');
    const fallback = catalogFallback(page);
    await expect(fallback).toBeVisible();

    // The broken version is rolled back; the Shell must not reuse the module it already loaded.
    await restore(page, CATALOG_ORIGIN);
    await fallback.getByRole('button', { name: 'Retry' }).click();

    await expect(catalogBikes(page).first()).toBeVisible();
    await expect(fallback).toBeHidden();
    await expectShellIntact(page);
  });
});
