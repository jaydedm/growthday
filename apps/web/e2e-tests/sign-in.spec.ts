import { test, expect } from '@playwright/test';

test.describe('sign in page', () => {

  test('has title and locale subpath', async ({ page }) => {
    await page.goto('/sign-in');
    await expect(page).toHaveTitle(/GrowthDay Personal Development/);
    await expect(page.url()).toContain('en-US');
  });

});
