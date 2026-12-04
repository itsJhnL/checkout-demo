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

test('empty coupon code asks for a code and sends no request', async ({ page }) => {
  const couponRequests = [];
  page.on('request', (req) => {
    if (req.url().includes('/api/coupon')) couponRequests.push(req.url());
  });

  await page.goto('/');
  await page.getByRole('button', { name: 'Apply coupon' }).click();
  await expect(page.locator('#coupon-message')).toHaveText('Enter a coupon code.');
  await expect(page.locator('#total')).toHaveText('$60.00');
  expect(couponRequests).toEqual([]);
});

test('coupon flow raises no JavaScript errors', async ({ page }) => {
  // Uncaught exceptions and unhandled promise rejections both arrive as "pageerror".
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));

  await page.goto('/');
  const apply = page.getByRole('button', { name: 'Apply coupon' });
  const message = page.locator('#coupon-message');

  await apply.click();
  await expect(message).toHaveText('Enter a coupon code.');

  await page.getByLabel('Coupon code').fill('NOPE');
  await apply.click();
  await expect(message).toHaveText('Invalid coupon code');

  await page.getByLabel('Coupon code').fill('SAVE10');
  await apply.click();
  await expect(message).toHaveText(/SAVE10 applied/);

  // Give deferred work (e.g. queued analytics) a moment to run before checking.
  await page.waitForTimeout(250);
  expect(errors).toEqual([]);
});
