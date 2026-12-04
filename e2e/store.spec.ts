import { expect, test } from '@playwright/test';

test('shopper sees the Catalog of Bikes inside the Shell', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('banner')).toContainText('Spoke & Chain');

  const catalog = page.getByRole('region', { name: 'Catalog' });
  const bikes = catalog.getByRole('listitem');
  await expect(bikes.first()).toBeVisible();
  expect(await bikes.count()).toBeGreaterThanOrEqual(6);

  const bike = bikes.first();
  await expect(bike.getByRole('heading')).not.toBeEmpty();
  await expect(bike).toContainText(/\$\d{1,3}(,\d{3})*\.\d{2}/);
  await expect(bike.getByRole('img')).toBeVisible();
});
