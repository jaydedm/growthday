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

});
