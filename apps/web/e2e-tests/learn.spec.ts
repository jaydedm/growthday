import { test, expect } from './fixtures-auth';

test.describe('Learn', () => {

  test('should render courses carousel', async ({ page }) => {
    await page.goto('/learn');
    const coursesCarousel = await page.getByTestId('courses-carousel');
    expect(coursesCarousel).toBeDefined();
  });

  test('should render replays carousel', async ({ page }) => {
    await page.goto('/learn');
    const replaysCarousel = await page.getByTestId('replays-carousel');
    expect(replaysCarousel).toBeDefined();
  });

});
