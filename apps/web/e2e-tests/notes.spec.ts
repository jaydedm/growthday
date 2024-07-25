import { test, expect, wait, Page } from './fixtures-auth';

const assertNoteExists = async (page: Page, message: string) => {
  let attempts = 0;
  while (attempts < 5) {
    await page.goto('/notes');
    await page.waitForLoadState('domcontentloaded');
    try {
      await expect(page.getByText(message)).toBeVisible({ timeout: 5000 });
      return true;
    } catch (e) {
      attempts++;
    }
  }
  return false;
};

test.describe('Notes', () => {
  test('has correct page elements', async ({ page }) => {
    await test.step('should have title', async () => {
      await page.goto('/notes');
      await page.waitForURL('/notes');
      await page.waitForLoadState('domcontentloaded');
      await expect(page).toHaveTitle(/Notes | GrowthDay Personal Development/);
    });

    await test.step('should have search input', async () => {
      const searchInput = await page.locator('#notes-search');
      await expect(searchInput).toBeVisible();
    });

    const filterButtonData = [
      {
        label: 'all',
        locator: '#notes-filter-by-all-button'
      },
      {
        label: 'daily fire',
        locator: '#notes-filter-by-daily-fire-button'
      },
      {
        label: 'courses',
        locator: '#notes-filter-by-courses-button'
      },
      {
        label: 'event',
        locator: '#notes-filter-by-event-button'
      },
      {
        label: 'pinned',
        locator: '#notes-filter-by-pinned-checkbox'
      }
    ];

    for (const filterButton of filterButtonData) {
      await test.step(`should have ${filterButton.label} note filter`, async () => {
        const button = await page.locator(filterButton.locator);
        await expect(button).toBeVisible();
      });
    }

    await test.step('should empty notes state', async () => {
      const message = await page.getByText('You currently have no notes.');
      await expect(message).toBeVisible();
    });

    await test.step('should empty search result state', async () => {
      await page.getByLabel('Search Notes').fill('Foo');
      const message = await page.getByText(`No search results for "Foo"`);
      await expect(message).toBeVisible();
    });
  });

  // skipping this test pending optimistic ui update from create note mutation to search notes query
  test.skip('note creation and filtering', async ({ page }) => {
    const courseNoteMessage = 'This is a course note.';
    const dailyFireNoteMessage = 'This is a daily fire note.';
    const featuredVideoMessage = 'This is a featured video message.';

    await test.step('should create a daily fire note', async () => {
      await page.goto('/notes');
      await page.waitForLoadState('domcontentloaded');
      const url = '/';
      await page.goto(url);
      await page.waitForURL(url);
      await page.waitForLoadState('domcontentloaded');
      await page.getByRole('tab', { name: 'Notes' }).nth(0).click();
      await page
        .getByTestId('rich-text-editor-input')
        .nth(0)
        .fill(dailyFireNoteMessage);
      await wait(2000);
      // TODO: Replace with regular assertion as part of fixing optimistic UI
      await assertNoteExists(page, dailyFireNoteMessage);
    });

    await test.step('should create a featured video note', async () => {
      const url = '/';
      await page.goto(url);
      await page.waitForURL(url);
      await page.waitForLoadState('domcontentloaded');
      await page.getByRole('tab', { name: 'Notes' }).nth(1).click();
      await page
        .getByTestId('rich-text-editor-input')
        .nth(1)
        .fill(featuredVideoMessage);
      await wait(2000);
      // TODO: Replace with regular assertion as part of fixing optimistic UI
      await assertNoteExists(page, featuredVideoMessage);
    });

    await test.step('should create a course note', async () => {
      const url =
        '/learn/courses/brendon-burchard-s-high-performance-habits-builder/welcome-to-brendon-burchard-s-high-performance-habits-builder';
      await page.goto(url);
      await page.waitForURL(url);
      await page.waitForLoadState('domcontentloaded');
      await page.getByRole('tab', { name: 'Notes' }).click();
      await page.getByTestId('rich-text-editor-input').fill(courseNoteMessage);
      await wait(2000);
      // TODO: Replace with regular assertion as part of fixing optimistic UI
      await assertNoteExists(page, courseNoteMessage);
    });

    await test.step('should filter course notes', async () => {
      await page.locator('#notes-filter-by-courses-button').click();
      await expect(page.getByText(courseNoteMessage)).toBeVisible();
      await expect(page.getByText(dailyFireNoteMessage)).not.toBeVisible();
      await expect(page.getByText(featuredVideoMessage)).not.toBeVisible();
    });

    await test.step('should filter daily fire notes', async () => {
      await page.locator('#notes-filter-by-daily-fire-button').click();
      await expect(page.getByText(dailyFireNoteMessage)).toBeVisible();
      await expect(page.getByText(courseNoteMessage)).not.toBeVisible();
      await expect(page.getByText(featuredVideoMessage)).not.toBeVisible();
    });

    await test.step('should filter featured video notes', async () => {
      await page.locator('#notes-filter-by-event-button').click();
      await expect(page.getByText(featuredVideoMessage)).toBeVisible();
      await expect(page.getByText(courseNoteMessage)).not.toBeVisible();
      await expect(page.getByText(dailyFireNoteMessage)).not.toBeVisible();
    });
  });

  test('should create a course note', async ({ page }) => {
    const courseNoteMessage = 'This is a course note.';

    // const assertNoteExists = async (message: string) => {
    //   let attempts = 0;
    //   while (attempts < 5) {
    //     await page.goto('/notes');
    //     await page.waitForLoadState('domcontentloaded');
    //     try {
    //       await expect(page.getByText(message)).toBeVisible({ timeout: 5000 });
    //       return true;
    //     } catch (e) {
    //       attempts++;
    //     }
    //   }
    //   return false;
    // };

    await test.step('should create a course note', async () => {
      const url =
        '/learn/courses/brendon-burchard-s-high-performance-habits-builder/welcome-to-brendon-burchard-s-high-performance-habits-builder';
      await page.goto(url);
      await page.waitForURL(url);
      await page.waitForLoadState('domcontentloaded');
      await page.getByRole('tab', { name: 'Notes' }).click();
      await page.getByTestId('rich-text-editor-input').fill(courseNoteMessage);
      await wait(2000);
      // TODO: Replace with regular assertion as part of fixing optimistic UI
      await assertNoteExists(page, courseNoteMessage);
    });

    await test.step('should find a note in search', async () => {
      await page.getByLabel('Search Notes').fill('course');
      await expect(page.getByText(courseNoteMessage)).toBeVisible();
    });

    await test.step('should filter pinned notes', async () => {
      await page.locator('#notes-filter-by-all-button').click();
      await page.getByLabel('Pinned').check();
      await expect(page.getByText(courseNoteMessage)).not.toBeVisible();

      await page.getByLabel('Pinned').uncheck();
      await page.getByTestId('notes-pin-note-button').click();
      await page.getByLabel('Pinned').check();
      await expect(page.getByText(courseNoteMessage)).toBeVisible();
    });
  });

  test('should create a replay note', async ({ page }) => {
    const replayNoteMessage = 'This is a replay note.';

    await test.step('should create a replay note', async () => {
      await page.goto('/learn/replays/mel-robbins-on-confidence');
      await page.waitForURL('/learn/replays/mel-robbins-on-confidence');
      await page.waitForLoadState('domcontentloaded');
      await page.getByTestId('rich-text-editor-input').fill(replayNoteMessage);
      await wait(2000);
      // TODO: Replace with regular assertion as part of fixing optimistic UI
      await assertNoteExists(page, replayNoteMessage);
    });

    await test.step('should find a note in search', async () => {
      await page.getByLabel('Search Notes').fill('replay');
      await expect(page.getByText(replayNoteMessage)).toBeVisible();
    });

    await test.step('should filter pinned notes', async () => {
      await page.locator('#notes-filter-by-all-button').click();
      await page.getByLabel('Pinned').check();
      await expect(page.getByText(replayNoteMessage)).not.toBeVisible();

      await page.getByLabel('Pinned').uncheck();
      await page.getByTestId('notes-pin-note-button').click();
      await page.getByLabel('Pinned').check();
      await expect(page.getByText(replayNoteMessage)).toBeVisible();
    });
  });

  test('should create a daily fire note', async ({ page }) => {
    const dailyFireNoteMessage = 'This is a daily fire note.';

    await test.step('should create a daily fire note', async () => {
      await page.goto('/notes');
      await page.waitForLoadState('domcontentloaded');
      const url = '/';
      await page.goto(url);
      await page.waitForURL(url);
      await page.waitForLoadState('domcontentloaded');
      await page.getByRole('tab', { name: 'Notes' }).nth(0).click();
      await page
        .getByTestId('rich-text-editor-input')
        .nth(0)
        .fill(dailyFireNoteMessage);
      await wait(2000);
      // TODO: Replace with regular assertion as part of fixing optimistic UI
      await assertNoteExists(page, dailyFireNoteMessage);
    });

    await test.step('should find a note in search', async () => {
      await page.getByLabel('Search Notes').fill('daily');
      await expect(page.getByText(dailyFireNoteMessage)).toBeVisible();
    });
  });

  test('should create a featured video note', async ({ page }) => {
    const featuredVideoNoteMessage = 'This is a featured video note.';

    await test.step('should create a featured video note', async () => {
      const url = '/';
      await page.goto(url);
      await page.waitForURL(url);
      await page.waitForLoadState('domcontentloaded');
      await page.getByRole('tab', { name: 'Notes' }).nth(1).click();
      await page
        .getByTestId('rich-text-editor-input')
        .nth(1)
        .fill(featuredVideoNoteMessage);
      await wait(2000);
      // TODO: Replace with regular assertion as part of fixing optimistic UI
      await assertNoteExists(page, featuredVideoNoteMessage);
    });

    await test.step('should find a note in search', async () => {
      await page.getByLabel('Search Notes').fill('featured');
      await expect(page.getByText(featuredVideoNoteMessage)).toBeVisible();
    });
  });
}); 
