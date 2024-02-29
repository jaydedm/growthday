import { test, expect } from '@playwright/test';

test.describe('sign in page', () => {

  test('has title', async ({ page }) => {
    await page.goto('/sign-in');
    await expect(page).toHaveTitle(/GrowthDay Personal Development/);
  });

});
