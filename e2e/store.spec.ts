import { expect, test } from '@playwright/test';

const CATEGORY = /^(road|MTB|gravel|e-bike)$/i;
const PRICE = /\$\d{1,3}(,\d{3})*\.\d{2}/;
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const SEMVER = /\d+\.\d+\.\d+/;
const COMMIT = /\b[0-9a-f]{7,40}\b/;
const LOADED = /loaded \d{1,2}:\d{2}:\d{2}/;
const MANIFEST_URL = /^https?:\/\/\S+\/mf-manifest\.json/;
const REMOTES = ['Catalog', 'Cart'];

// The epic's single happy-path test: it grows with each slice.
test('shopper browses the Catalog, fills the Cart and places an Order', async ({ page }) => {
  await page.goto('/');

  // Shell + Catalog
  await expect(page.getByRole('banner')).toContainText('Spoke & Chain');

  const catalog = page.getByRole('region', { name: 'Catalog' });
  const bikes = catalog.getByRole('listitem');
  await expect(bikes.first()).toBeVisible();
  const count = await bikes.count();
  expect(count).toBeGreaterThanOrEqual(6);
  expect(count).toBeLessThanOrEqual(8);

  for (const bike of await bikes.all()) {
    const name = (await bike.getByRole('heading').textContent())?.trim() ?? '';
    expect(name).not.toBe('');
    await expect(bike).toContainText(PRICE);
    await expect(bike.getByText(CATEGORY)).toBeVisible();

    const picture = bike.getByRole('img', { name: new RegExp(`^${escape(name)} in .+`) });
    await expect(picture).toBeVisible();
    const label = (await picture.getAttribute('aria-label')) ?? '';
    const colour = label.slice(`${name} in `.length);
    expect(colour).not.toBe('');
    await expect(bike.getByText(colour, { exact: true })).toBeVisible();
  }

  // Cart
  const cartButton = page.getByRole('banner').getByRole('button', { name: /^Cart/ });
  await expect(cartButton).toHaveAccessibleName('Cart, 0 Bikes');

  // A malformed Add to Cart event is ignored.
  await page.evaluate(() => {
    window.dispatchEvent(new CustomEvent('spoke:add-to-cart', { detail: { id: 'nope' } }));
  });

  const aero = bikes.filter({ hasText: 'Aero R1' });
  const gravel = bikes.filter({ hasText: 'Gravel King' });

  await aero.getByRole('button', { name: 'Add to Cart' }).click();
  await expect(cartButton).toHaveAccessibleName('Cart, 1 Bike');

  await aero.getByRole('button', { name: 'Add to Cart' }).click();
  await expect(cartButton).toHaveAccessibleName('Cart, 2 Bikes');

  await gravel.getByRole('button', { name: 'Add to Cart' }).click();
  await expect(cartButton).toHaveAccessibleName('Cart, 3 Bikes');

  await cartButton.click();
  const cart = page.getByRole('region', { name: 'Your Cart' });
  const lines = cart.getByRole('listitem');
  await expect(lines).toHaveCount(2);

  const aeroLine = lines.filter({ hasText: 'Aero R1' });
  await expect(aeroLine).toContainText('Qty 2');
  await expect(aeroLine).toContainText('$5,798.00');
  await expect(lines.filter({ hasText: 'Gravel King' })).toContainText('Qty 1');
  // Aero R1 $2,899.00 x 2 + Gravel King $1,799.00
  await expect(cart.getByText('Subtotal')).toContainText('$7,597.00');

  // The Cart survives a reload, and a corrupted persisted line is dropped.
  await page.evaluate(() => {
    const saved = JSON.parse(localStorage.getItem('spoke:cart') ?? '[]');
    localStorage.setItem('spoke:cart', JSON.stringify([...saved, { bike: { id: 'x' } }]));
  });
  await page.reload();
  await expect(cartButton).toHaveAccessibleName('Cart, 3 Bikes');
  await cartButton.click();
  await expect(lines).toHaveCount(2);

  await lines
    .filter({ hasText: 'Gravel King' })
    .getByRole('button', { name: 'Remove Gravel King' })
    .click();
  await expect(lines).toHaveCount(1);
  await expect(cart.getByText('Subtotal')).toContainText('$5,798.00');
  await expect(cartButton).toHaveAccessibleName('Cart, 2 Bikes');

  // Checkout
  await cart.getByRole('link', { name: 'Checkout' }).click();
  await expect(page).toHaveURL(/\/checkout$/);
  const checkout = page.getByRole('region', { name: 'Checkout' });
  await expect(checkout.getByRole('heading', { name: 'Checkout', level: 1 })).toBeVisible();
  const summaryLines = checkout.getByRole('list', { name: 'Order summary' }).getByRole('listitem');
  await expect(summaryLines).toHaveCount(1);
  await expect(summaryLines.first()).toContainText('Aero R1');
  await expect(summaryLines.first()).toContainText('Qty 2');
  await expect(summaryLines.first()).toContainText('$5,798.00');
  await expect(checkout.getByText('Subtotal')).toContainText('$5,798.00');

  // An Order needs the shopper's name and a valid email.
  const placeOrder = checkout.getByRole('button', { name: 'Place order' });
  await placeOrder.click();
  await expect(checkout.getByRole('heading', { name: 'Checkout', level: 1 })).toBeVisible();
  await checkout.getByLabel('Name').fill('Ada Lovelace');
  await checkout.getByLabel('Email').fill('not-an-email');
  await placeOrder.click();
  await expect(checkout.getByRole('heading', { name: 'Checkout', level: 1 })).toBeVisible();
  await expect(cartButton).toHaveAccessibleName('Cart, 2 Bikes');

  await checkout.getByLabel('Email').fill('ada@example.com');
  await placeOrder.click();

  const confirmation = page.getByRole('region', { name: 'Order confirmed' });
  await expect(confirmation.getByRole('heading', { name: /Thank you, Ada Lovelace/ })).toBeVisible();
  await expect(confirmation.getByTestId('order-number')).toHaveText(/^SC-\d{6}$/);
  await expect(confirmation).toContainText('ada@example.com');
  await expect(confirmation).toContainText('$5,798.00');
  await expect(cartButton).toHaveAccessibleName('Cart, 0 Bikes');

  // The Cart stays empty after a reload, and Checkout has nothing to order.
  await page.reload();
  await expect(cartButton).toHaveAccessibleName('Cart, 0 Bikes');
  await expect(checkout.getByText('Your Cart is empty.')).toBeVisible();
  await expect(checkout.getByRole('button', { name: 'Place order' })).toHaveCount(0);
  await cartButton.click();
  await expect(cart.getByText('Your Cart is empty.')).toBeVisible();
  await expect(cart.getByRole('link', { name: 'Checkout' })).toHaveCount(0);
  await cartButton.click();

  const summary = page.getByRole('contentinfo', { name: 'Build Info' });
  for (const name of REMOTES) {
    const line = summary.getByRole('listitem').filter({ hasText: name });
    await expect(line).toContainText(SEMVER);
    await expect(line).toContainText(COMMIT);
    await expect(line).toContainText(LOADED);
  }

  await summary.getByRole('link', { name: 'Build Info' }).click();
  await expect(page).toHaveURL(/\/status$/);
  await expect(page.getByRole('heading', { name: 'Build Info', level: 1 })).toBeVisible();

  const expectFullBuildInfo = async () => {
    for (const name of REMOTES) {
      const section = page.getByRole('region', { name: `${name} Remote` });
      await expect(section.getByTestId('version')).toHaveText(SEMVER);
      await expect(section.getByTestId('commit')).toHaveText(COMMIT);
      await expect(section.getByTestId('loaded-at')).toHaveText(/\d{1,2}:\d{2}:\d{2}/);
      await expect(section.getByText('Manifest URL', { exact: true })).toBeVisible();
      await expect(section.getByTestId('manifest-url')).toHaveText(MANIFEST_URL);
    }
  };
  await expectFullBuildInfo();

  await page.reload();
  await expectFullBuildInfo();
});
