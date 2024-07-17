import { test, expect } from './fixtures';

test.describe('Home', () => {
  test('has title', async ({ page }) => {
    await page.goto('/');
    await page.waitForURL('/');
    await page.waitForLoadState('domcontentloaded');
    await expect(page).toHaveTitle(/GrowthDay Personal Development/);
  });

  test.skip('should load within 2 seconds under normal internet conditions', async ({
    page
  }) => {
    // Measure and verify the load time of the home page to ensure it does not exceed 2 seconds under normal internet conditions
    // TODO: Move to benchmark testing - playwright not ideal for testing performance speed due to additional mock execution layer
    const startTime = Date.now();
    await page.goto('/');
    await page.waitForURL('/');
    await page.waitForLoadState('domcontentloaded');
    const endTime = Date.now();
    const loadTime = endTime - startTime;
    // Can depend on other test workers requests to the server, not consistent
    expect(loadTime).toBeLessThan(2000);
  });
});
