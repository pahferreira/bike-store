import { expect, test } from '@playwright/test';

test('shopper adds Bikes to the Cart from the Catalog', async ({ page }) => {
  await page.goto('/');

  const catalog = page.getByRole('region', { name: 'Catalog' });
  const header = page.getByRole('banner');
  const cartButton = header.getByRole('button', { name: /^Cart/ });

  await expect(cartButton).toHaveAccessibleName('Cart, 0 Bikes');

  const aero = catalog.getByRole('listitem').filter({ hasText: 'Aero R1' });
  const gravel = catalog.getByRole('listitem').filter({ hasText: 'Gravel King' });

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
