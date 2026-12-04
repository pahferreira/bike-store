import { expect, test } from '@playwright/test';

const CATEGORY = /^(road|MTB|gravel|e-bike)$/i;
const PRICE = /\$\d{1,3}(,\d{3})*\.\d{2}/;
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// The epic's single happy-path test: it grows with each slice.
test('shopper browses the Catalog and fills the Cart', async ({ page }) => {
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
});
