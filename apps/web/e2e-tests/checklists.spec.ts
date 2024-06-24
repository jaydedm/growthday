import { test, expect } from './fixtures-auth';

test.describe('Checklists', () => {

  test('has title', async ({ page }) => {
    await page.goto('/checklists');
    await page.waitForURL('/checklists');
    await page.waitForLoadState('domcontentloaded');
    await expect(page).toHaveTitle(/Checklists | GrowthDay Personal Development/);
  });

});
