const { test, expect } = require('@playwright/test');

test('valid coupon updates the total', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Coupon code').fill('SAVE10');
  await page.getByRole('button', { name: 'Apply coupon' }).click();
  await expect(page.locator('#coupon-message')).toHaveText(/SAVE10 applied/);
  await expect(page.locator('#total')).toHaveText('$54.00');
});

test('invalid coupon shows an error', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Coupon code').fill('NOPE');
  await page.getByRole('button', { name: 'Apply coupon' }).click();
  await expect(page.locator('#coupon-message')).toHaveText('Invalid coupon code');
});
