import { expect, test } from '@playwright/test';

const CATEGORY = /^(road|MTB|gravel|e-bike)$/i;
const PRICE = /\$\d{1,3}(,\d{3})*\.\d{2}/;
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

test('shopper sees the Catalog of Bikes inside the Shell', async ({ page }) => {
  await page.goto('/');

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

    // The picture is described as "<name> in <colour>", and the colour is shown on the card.
    const picture = bike.getByRole('img', { name: new RegExp(`^${escape(name)} in .+`) });
    await expect(picture).toBeVisible();
    const label = (await picture.getAttribute('aria-label')) ?? '';
    const colour = label.slice(`${name} in `.length);
    expect(colour).not.toBe('');
    await expect(bike.getByText(colour, { exact: true })).toBeVisible();
  }
});
