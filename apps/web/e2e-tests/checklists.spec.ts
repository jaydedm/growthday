import { test, expect, wait } from './fixtures-auth';
import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import { CHECKLIST_ITEM_MIN } from '@/app/[lang]/(shell)/checklists/constants';
dayjs.extend(utc);
dayjs.extend(timezone);

test.describe('Checklists', () => {

  test('has correct page elements', async ({ page }) => {
    test.setTimeout(60000); 
    await test.step('should have title', async () => {
      await page.goto('/checklists');
      await page.waitForURL('/checklists');
      await page.waitForLoadState('load');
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
      await expect(page.locator('#checklist-calendar')).toBeVisible();
    });

    await test.step('should have checklist list', async () => {
      await expect(page.locator('#checklist-list')).toBeVisible();
    });

    await test.step(`should have minimum of ${CHECKLIST_ITEM_MIN} placeholder checklist items`, async () => {
      await expect(page.locator('#new-checklist-item-input-1')).toBeVisible();
      await expect(page.locator('#new-checklist-item-input-2')).toBeVisible();
      await expect(page.locator('#new-checklist-item-input-3')).toBeVisible();
    });
  });

  test.skip('checklist calendar', async ({ page }) => {
    test.setTimeout(60000); 

    await test.step('should have title', async () => {
      await page.goto('/checklists');
      await page.waitForURL('/checklists');
      await page.waitForLoadState('load');
    });

    await test.step('should have checklist formatted display date', async () => {
      await expect(page.locator('#checklist-date')).toBeVisible();
    });

    await test.step('should show month and year for dates displayed', async () => {
      await expect(page.getByText(dayjs.tz().format('MMM'))).toBeVisible();
      await expect(page.getByText(dayjs.tz().format('YYYY'))).toBeVisible();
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
            `[data-date="${dayjs.tz().startOf('week').add(i, 'days').toISOString()}"]`
          )
        ).toBeDefined();
      }
    });

    await test.step('should navigate to previous calendar week', async () => {
      await page.locator('#checklist-calendar-previous-button').click();
      for (const [i, _] of Array.from({ length: 7 }).entries()) {
        await expect(
          page.locator(
            `[data-date="${dayjs.tz().startOf('week').subtract(1, 'week').add(i, 'days').toISOString()}"]`
          )
        ).toBeDefined();
      }
    });

    await test.step('should navigate to following calendar week', async () => {
      await page.locator('#checklist-calendar-next-button').click();
      for (const [i, _] of Array.from({ length: 7 }).entries()) {
        await expect(
          page.locator(
            `[data-date="${dayjs.tz().startOf('week').add(i, 'days').toISOString()}"]`
          )
        ).toBeDefined();
      }
    });
  });

  test('checklist', async ({ page }) => {
    test.setTimeout(60000); 
    const sunday = dayjs.tz().startOf('week').subtract(1, 'week');
    const monday = sunday.add(1, 'day');
    const tuesday = monday.add(1, 'day');
    const wednesday = tuesday.add(1, 'day');
    const thursday = wednesday.add(1, 'day');
    const friday = thursday.add(1, 'day');

    await test.step('should have title', async () => {
      await page.goto('/checklists');
      await page.waitForURL('/checklists');
      await page.waitForLoadState('domcontentloaded');
      await expect(page).toHaveTitle(
        /Checklists | GrowthDay Personal Development/
      );
      await expect(page.getByPlaceholder('Add a task').nth(2)).toBeVisible();
    });

    await test.step('navigate to previous sunday', async () => {
      await page.clock.setFixedTime(sunday.toDate());
      await page.goto('/checklists');
      await page.waitForURL('/checklists');
      await page.waitForLoadState('load');
    });

    await test.step('create a non recurring checklist item', async () => {
      await page.getByPlaceholder('Add a task').nth(0).fill('Sunday');
      await page.getByRole('button', { name: 'Save' }).click();
      await page.waitForLoadState('networkidle');
      await expect(page.getByPlaceholder('Add a task').nth(2)).not.toBeVisible();
      await expect(page.locator('div').filter({ hasText: /^Sunday$/ }).nth(1)).toBeVisible();
    });

    await test.step('create a recurring checklist item', async () => {
      await page.getByPlaceholder('Add a task').nth(0).fill('Sunday Daily');
      await page.getByRole('button', { name: 'Save' }).click();
      await page.waitForLoadState('load');
      await expect(page.getByPlaceholder('Add a task').nth(2)).not.toBeVisible();
      const sundayDailyLocator = page.locator('div').filter({ hasText: /^Sunday Daily$/ });
      await expect(sundayDailyLocator.nth(1)).toBeVisible();
      await page.getByLabel('Checklist Options').nth(1).click();
      await page.getByRole('menuitem', { name: 'Repeat Daily' }).click();
      await expect(page.getByText('Recurring task saved')).toBeVisible();
      await page.waitForLoadState('load');
      await wait(500);
    });

    await test.step('navigate to monday', async () => {
      await page.clock.setFixedTime(monday.toDate());
      await page.goto('/checklists');
      await page.waitForURL('/checklists');
      await page.waitForLoadState('load');
      const sundayDailyLocator = page.locator('div').filter({ hasText: /^Sunday Daily$/ });
      await sundayDailyLocator.nth(0).click();
      await expect(sundayDailyLocator.nth(1)).toBeVisible();
      await expect(page.locator('div').filter({ hasText: /^Sunday$/ }).nth(1)).not.toBeVisible();
    });

    await test.step('edit recurring checklist item title for monday only', async () => {
      await page.getByPlaceholder('Checklist item').click();
      await page.getByPlaceholder('Checklist item').fill('Sunday Daily Edited Mon');
      await page.getByPlaceholder('Checklist item').press('Enter');
      await page.getByLabel('This instance').check();
      await page.getByRole('button', { name: 'Save' }).click();
      await expect(page.locator('div').filter({ hasText: /^Sunday Daily Edited Mon$/ }).nth(1)).toBeVisible();
      await expect(page.locator('div').filter({ hasText: /^Sunday Daily$/ }).nth(1)).not.toBeVisible();
    });
    
    await test.step('navigate to tuesday', async () => {
      await page.clock.setFixedTime(tuesday.toDate());
      await page.goto('/checklists');
      await page.waitForURL('/checklists');
      await page.waitForLoadState('load');
      await expect(page.locator('div').filter({ hasText: /^Sunday Daily$/ }).nth(1)).toBeVisible();
      await expect(page.locator('div').filter({ hasText: /^Sunday Daily Edited Mon$/ }).nth(1)).not.toBeVisible();
    });

    await test.step('delete single instance of recurring checklist item', async () => {
      await page.getByLabel('Checklist Options').click();
      await page.getByRole('menuitem', { name: 'Delete' }).click();
      await page.getByLabel('This instance').check();
      await page.getByRole('button', { name: 'Save' }).click();
      await page.waitForLoadState('networkidle');
      await expect(page.locator('div').filter({ hasText: /^Sunday Daily$/ }).nth(1)).not.toBeVisible();
    });

    await test.step('navigate to wednesday', async () => {
      await page.clock.setFixedTime(wednesday.toDate());
      await page.goto('/checklists');
      await page.waitForURL('/checklists');
      await page.waitForLoadState('load');
      await expect(page.locator('div').filter({ hasText: /^Sunday Daily$/ }).nth(1)).toBeVisible();
    });

    await test.step('edit recurring checklist item for current and future instances', async () => {
      await page.getByPlaceholder('Checklist item').fill('Sunday Daily Edited Wed');
      await page.getByPlaceholder('Checklist item').press('Enter');
      await page.getByLabel('This and all future days').check();
      await page.getByRole('button', { name: 'Save' }).click();
      await page.waitForLoadState('load');
      await expect(page.locator('div').filter({ hasText: /^Sunday Daily Edited Wed$/ }).nth(1)).toBeVisible();
      await expect(page.locator('div').filter({ hasText: /^Sunday Daily$/ }).nth(1)).not.toBeVisible();
      await wait(500);
    });

    await test.step('navigate to thursday', async () => {
      await page.clock.setFixedTime(thursday.toDate());
      await page.goto('/checklists');
      await page.waitForURL('/checklists');
      await page.waitForLoadState('load');
    });

    await test.step('delete recurring checklist item title for current and future instances', async () => {
      await page.getByLabel('Checklist Options').nth(0).click();
      await page.getByRole('menuitem', { name: 'Delete' }).click();
      await page.getByLabel('This and all future days').check();
      await page.getByRole('button', { name: 'Save' }).click();
      await page.waitForLoadState('load');
      await expect(page.locator('div').filter({ hasText: /^Sunday Daily Edited Wed$/ }).nth(1)).not.toBeVisible();
    });

    await test.step('navigate to friday', async () => {
      await page.clock.setFixedTime(friday.toDate());
      await page.goto('/checklists');
      await page.waitForURL('/checklists');
      await page.waitForLoadState('load');
      await expect(page.locator('div').filter({ hasText: /^Sunday Daily Edited Wed$/ }).nth(1)).not.toBeVisible();
    });

  });

});
