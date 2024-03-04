import { test, expect } from './fixtures';

test.describe('home page', () => {

  test('has title', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/GrowthDay Personal Development/);
  });

});
