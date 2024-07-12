import { test, expect } from './fixtures-auth';
import { analyzeAccessibility } from './utils/analyzeAccessibility';
import * as Performance from './utils/evaluatePerformance';

test.describe('Checklists', () => {
  test('has correct page elements', async ({ page }) => {
    await test.step('should have title', async () => {
      await page.goto('/checklists');
      await page.waitForURL('/checklists');
      await page.waitForLoadState('domcontentloaded');
      await expect(page).toHaveTitle(
        /Checklists | GrowthDay Personal Development/
      );
    });

    await test.step('should have page heading', async () => {
      await expect(page.getByTestId('page-heading')).toBeVisible();
      await expect(page.getByTestId('page-heading')).toContainText(
        'Checklists'
      );
    });

    await test.step('should have checklist calendar', async () => {
      await expect(
        page.getByTestId('checklist-calendar-menu-button')
      ).toBeVisible();
    });

    await test.step('should have task calendar previous button', async () => {
      await expect(
        page.getByTestId('checklistItem-calendar-previous-button')
      ).toBeVisible();
    });

    await test.step('should have task calendar next button', async () => {
      await expect(
        page.getByTestId('checklistItem-calendar-next-button')
      ).toBeVisible();
    });

    await test.step('should have task calendar dates', async () => {
      await expect(
        page.getByTestId('todo-calendar-date').first()
      ).toBeVisible();
    });

    await test.step('should have 3 task items', async () => {
      for (const [i, _] of Array.from({ length: 3 }).entries()) {
        await expect(
          page.getByTestId('new-ChecklistItem-completed-checkbox').nth(i)
        ).toBeVisible();
        await expect(
          page.getByPlaceholder(`ChecklistItem item #${i + 1}`)
        ).toBeVisible();
      }
    });
  });

  // Test for accessibility: WCAG 2.1 AA standards compliance
  test('should meet WCAG 2.1 A and AA standards', async ({
    page,
  }, testInfo) => {
    await page.goto('/checklists');
    await page.waitForURL('/checklists');

    await analyzeAccessibility(page, testInfo, 2);
  });

  //Performance Related tests
  test('should validate performance metrics for the checklists page', async ({
    page,
  }) => {
    await page.goto('/checklists');

    // Load time
    await test.step('Load time should be acceptable', async () => {
      await Performance.evaluateLoadTime(page, 4500); //TODO: Reduce
    });

    // Resource timing
    await test.step('Resource timing should be acceptable', async () => {
      await Performance.evaluateResourcePerformance(page, 1600); //TODO: Reduce
    });

    // Paint timing
    await test.step('Paint timing should be acceptable', async () => {
      await Performance.evaluatePaintTiming(page, 2000); //TODO: Reduce
    });

    // Largest contentful paint
    await test.step('Largest contentful paint should be acceptable', async () => {
      await Performance.evaluateLargestContentfulPaint(page);
    });

    // Cumulative layout shift
    await test.step('Cumulative layout shift should be acceptable', async () => {
      await Performance.evaluateCumulativeLayoutShift(page);
    });

    // Long tasks
    await test.step('Long tasks should be acceptable', async () => {
      await Performance.evaluateLongTaskPerformance(page);
    });

    // Reduce unused JavaScript
    await test.step('Unused JavaScript should be minimal', async () => {
      await Performance.evaluateUnusedJSResources(page);
    });

    // Reduce unused CSS
    await test.step('Unused CSS should be minimal', async () => {
      await Performance.evaluateUnusedCSS(page);
    });
  });
});
