import { test, expect, wait } from './fixtures-auth';
import dayjs from 'dayjs';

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

    await test.step('should have full checklist calendar button', async () => {
      await expect(
        page.locator('#checklist-full-calendar-menu-button')
      ).toBeVisible();
    });

    await test.step('should have checklist calendar', async () => {
      await expect(page.locator('#checklist-calendar')).toBeVisible();
    });
  });

  test('checklist calendar', async ({ page }) => {
    await test.step('should have title', async () => {
      await page.goto('/checklists');
      await page.waitForURL('/checklists');
      await page.waitForLoadState('domcontentloaded');
      await expect(page).toHaveTitle(
        /Checklists | GrowthDay Personal Development/
      );
    });

    await test.step('should have checklist formatted display date', async () => {
      await expect(page.locator('#checklist-date')).toBeVisible();
    });

    await test.step('should show month and year for dates displayed', async () => {
      await expect(page.getByText(dayjs().format('MMM'))).toBeVisible();
      await expect(page.getByText(dayjs().format('YYYY'))).toBeVisible();
    });

    await test.step('should have previous button', async () => {
      await expect(
        page.locator('#checklist-calendar-previous-button')
      ).toBeVisible();
    });

    await test.step('should have next button', async () => {
      await page.locator('#checklist-calendar-previous-button').click();
      await expect(
        page.locator('#checklist-calendar-next-button')
      ).toBeVisible();
    });

    await test.step('should have current weeks calendar dates', async () => {
      for (const [i, _] of Array.from({ length: 7 }).entries()) {
        await expect(
          page.locator(
            `[data-date="${dayjs().startOf('week').add(i, 'days').toISOString()}"]`
          )
        ).toBeDefined();
      }
    });

    await test.step('should navigate to previous calendar week', async () => {
      await page.locator('#checklist-calendar-previous-button').click();
      for (const [i, _] of Array.from({ length: 7 }).entries()) {
        await expect(
          page.locator(
            `[data-date="${dayjs().startOf('week').subtract(1, 'week').add(i, 'days').toISOString()}"]`
          )
        ).toBeDefined();
      }
    });

    await test.step('should navigate to following calendar week', async () => {
      await page.locator('#checklist-calendar-next-button').click();
      for (const [i, _] of Array.from({ length: 7 }).entries()) {
        await expect(
          page.locator(
            `[data-date="${dayjs().startOf('week').add(i, 'days').toISOString()}"]`
          )
        ).toBeDefined();
      }
    });
  });

  test('checklist full calendar', async ({ page }) => {
    await test.step('should have title', async () => {
      await page.goto('/checklists');
      await page.waitForURL('/checklists');
      await page.waitForLoadState('domcontentloaded');
      await expect(page).toHaveTitle(
        /Checklists | GrowthDay Personal Development/
      );
    });

    await test.step('should open modal on menu button click', async () => {
      await page.locator('#checklist-full-calendar-menu-button').click();
      await expect(
        page.locator('#checklist-full-calendar-modal-container')
      ).toBeVisible();
    });

    await test.step('should set selected date in both calendars', async () => {
      const firstOfMonth = await page.locator(
        `[data-timestamp="${dayjs().startOf('month').unix() * 1000}"]`
      );
      await firstOfMonth.click();
      await page.locator('#checklist-full-calendar-confirm-button').click();
      for (const [i, _] of Array.from({ length: 7 }).entries()) {
        await expect(
          page.locator(
            `[data-date="${dayjs().startOf('month').startOf('week').add(i, 'days').toISOString()}"]`
          )
        ).toBeVisible();
      }
    });
  });

  test('checklist', async ({ page }) => {
    await test.step('should have three checklist item placeholders', async () => {
      await page.goto('/checklists');
      await page.waitForURL('/checklists');
      await page.waitForLoadState('domcontentloaded');
      await expect(page.getByPlaceholder('Task Item #1')).toBeVisible();
      await expect(page.getByPlaceholder('Task Item #2')).toBeVisible();
      await expect(page.getByPlaceholder('Task Item #3')).toBeVisible();
    });

    await test.step('should save new checklist item with mouse click', async () => {
      await page.getByPlaceholder('Task Item #1').fill('Task A');
      await page.getByRole('button', { name: 'Save' }).click();
      await expect(page.getByPlaceholder('Task Item #3')).not.toBeVisible();
      await wait(2000);
    });

    await test.step('should check item as completed', async () => {
      await page.getByLabel('Checklist item completed').check();
      await expect(page.getByLabel('Checklist item completed')).toBeChecked();
      await page.waitForEvent('response');
    });

    await test.step('should change item recurrence to daily', async () => {
      await page.locator('#checklist-item-recurrence-menu-button').click();
      await page.locator('#checklist-item-daily-recurrence-button').click();
      await page.waitForEvent('response');
    });

    await test.step('should change item recurrence to weekly', async () => {
      await page.locator('#checklist-item-recurrence-menu-button').click();
      await page.locator('#checklist-item-weekly-recurrence-button').click();
      await page.waitForEvent('response');
    });

    await test.step('should delete item', async () => {
      await page.locator('#checklist-item-delete-menu-button').click();
      await page.locator('#checklist-item-delete-button').click();
      await expect(page.getByPlaceholder('Task Item #1')).toBeVisible();
    });
  });
});
