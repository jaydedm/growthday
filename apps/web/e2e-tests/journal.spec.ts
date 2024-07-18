import { test, expect, Page, Response } from './fixtures-auth';

test.describe('Journal', () => {
  // Before hook to navigate to the journal page and wait for it to load
  test.beforeEach(async ({ page }) => {
    await page.goto('/journal');
    await page.waitForURL('/journal');
    await expect(page.url()).toContain('/journal');
  });

  // Helper function to wait for the entry to be saved
  async function waitForSave(page: Page) {
    await page.waitForResponse((response: Response) => {
      const requestData = response.request().postData();
      return (
        response.url().includes('/graphql') &&
        response.status() === 200 &&
        requestData !== null &&
        requestData.includes('createJournal')
      );
    });
  }

  // Helper function to wait for the entry to be deleted
  async function waitForDelete(page: Page) {
    await page.waitForResponse((response: Response) => {
      const requestData = response.request().postData();
      return (
        response.url().includes('/graphql') &&
        response.status() === 200 &&
        requestData !== null &&
        requestData.includes('deleteJournal')
      );
    });
  }

  // Helper function to fill entries
  async function fillEntries(page: Page, count: number, text: string) {
    for (let i = 0; i < count; i++) {
      const markdown = page.getByLabel('editable markdown').nth(i);
      await expect(markdown).toBeVisible();
      await expect(markdown).toHaveText('');
      await markdown.fill(text);
    }
  }

  // Helper function to save an entry
  async function saveEntry(page: Page) {
    await page.getByRole('button', { name: 'Save' }).click();
    await waitForSave(page);
  }

  // Helper function to delete an entry
  async function deleteEntry(page: Page, tabName: string) {
    await expect(
      page
        .locator('div')
        .filter({ hasText: new RegExp(`^${tabName}$`) })
        .getByRole('tab')
    ).toBeVisible();
    await page.locator('.MuiCardContent-root').click();
    await expect(page.locator('.MuiCardContent-root')).toBeVisible();
    await expect(page.getByRole('main')).toContainText('This is a test entry');
    await page
      .locator('div')
      .filter({ hasText: new RegExp(`^${tabName}$`) })
      .getByRole('button')
      .nth(1)
      .click();
    await page.getByRole('menuitem', { name: 'Delete' }).click();
    await page.getByRole('button', { name: 'Yes, delete entry' }).click();
    await waitForDelete(page);
    await expect(page.getByAltText('No Journal')).toBeVisible();
  }

  test('should load journal page successfully', async ({ page }) => {
    await expect(page.getByTestId('journal-title')).toBeVisible();
    await expect(
      page.getByRole('tab', { name: 'Morning Mindset' })
    ).toBeVisible();
    await expect(
      page.getByRole('tab', { name: 'Evening Review' })
    ).toBeVisible();
    await expect(
      page.getByRole('tab', { name: 'Growth Prompts' })
    ).toBeVisible();
    await expect(
      page.getByRole('tab', { name: 'Weekly Review' })
    ).toBeVisible();
    await expect(
      page.getByRole('tab', { name: 'Monthly Review' })
    ).toBeVisible();

    // Not checking RTE for now, will we be keeping this RTE?

    await expect(page.getByRole('heading', { name: 'Activity' })).toBeVisible();
    await expect(
      page.getByPlaceholder('Search', { exact: true })
    ).toBeVisible();
    await expect(page.getByLabel('All').last()).toBeVisible();
    await expect(page.locator('.MuiCardContent-root')).toBeVisible();
  });

  test('should display a blank free-form entry form at the top of the journal section', async ({
    page
  }) => {
    const entryForm = await page.getByLabel('editable markdown');
    await expect(entryForm).toBeVisible();
    await expect(entryForm).toHaveText('');
  });

  test('should allow selecting from five journal prompts and display relevant questions or categories', async ({
    page
  }) => {
    // Prompt Buttons
    const promptButtons = [
      page.getByRole('tab', { name: 'Morning Mindset' }),
      page.getByRole('tab', { name: 'Evening Review' }),
      page.getByRole('tab', { name: 'Growth Prompts' }),
      page.getByRole('tab', { name: 'Weekly Review' }),
      page.getByRole('tab', { name: 'Monthly Review' })
    ];
    const clearPromptBtn = page.getByRole('button', { name: 'Clear Prompt' });

    // Loop through each prompt button and test it
    for (const promptButton of promptButtons) {
      await expect(promptButton).toBeVisible();
      await expect(promptButton).toHaveAttribute('aria-selected', 'false');
      await expect(clearPromptBtn).not.toBeVisible();
      await promptButton.click();
      await expect(promptButton).toHaveAttribute('aria-selected', 'true');
      await expect(clearPromptBtn).toBeVisible();
      // TODO: Check for the prompt text, is it random?
      await clearPromptBtn.click();
      await expect(promptButton).toHaveAttribute('aria-selected', 'false');
      await expect(clearPromptBtn).not.toBeVisible();
    }
  });

  // TODO: Address this test flaking/failing on PR's unrelated to journal.
  // test.describe('Partial Entries Submission', () => {
  //   const tabs = [
  //     { name: 'Morning Mindset', count: 1 },
  //     { name: 'Evening Review', count: 1 },
  //     { name: 'Growth Prompts', count: 1 },
  //     { name: 'Weekly Review', count: 1 },
  //     { name: 'Monthly Review', count: 1 }
  //   ];

  //   for (const tab of tabs) {
  //     test(tab.name, async ({ page }) => {
  //       await page.getByRole('tab', { name: tab.name }).click();
  //       await fillEntries(page, tab.count, 'This is a test entry');
  //       await saveEntry(page);
  //       await deleteEntry(page, tab.name);
  //     });
  //   }
  // });

  // TODO: Address this test flaking/failing on PR's unrelated to journal.
  // test.describe('Full Entries Submission', () => {
  //   const tabs = [
  //     { name: 'Morning Mindset', count: 10 },
  //     { name: 'Evening Review', count: 6 },
  //     { name: 'Growth Prompts', count: 1 },
  //     { name: 'Weekly Review', count: 5 },
  //     { name: 'Monthly Review', count: 7 }
  //   ];

  //   for (const tab of tabs) {
  //     test(tab.name, async ({ page }) => {
  //       await page.getByRole('tab', { name: tab.name }).click();
  //       await fillEntries(page, tab.count, 'This is a test entry');
  //       await saveEntry(page);
  //       await deleteEntry(page, tab.name);
  //     });
  //   }
  // });

  // Skipped Tests
  test.skip('should allow typing and formatting entries without restrictions', async ({
    page
  }) => {
    // Ensure that users can type and format their entries without restrictions
    // TODO: Add after RTE is confirmed
  });

  test.skip('should auto-save the entry after over a minute of inactivity', async ({
    page
  }) => {
    // Simulate inactivity for over a minute and confirm that the entry auto-saves
    const entryForm = await page.getByLabel('editable markdown').first();
    await expect(entryForm).toBeVisible();
    await expect(entryForm).toHaveText('');
    await entryForm.fill('This is a test entry');

    // Simulate 1 minute of inactivity, may not want to run this one all the time
    // due to the long wait time.
    await page.waitForTimeout(60000);

    // Check if the auto-save indicator is visible
    await expect(page.getByText('Auto-saved')).toBeVisible(); //exact text may differ
  });

  test.skip('should prompt with save/cancel/discard options when navigating away with unsaved changes', async ({
    page
  }) => {
    // Attempt to navigate away with unsaved changes and check if a prompt with save/cancel/discard options appears
    const entryForm = await page.getByLabel('editable markdown').first();
    await expect(entryForm).toBeVisible();
    await expect(entryForm).toHaveText('');
    await entryForm.fill('This is a test entry');

    // Attempt to navigate away
    await page.goto('/dashboard');

    // Check for the prompt
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Save' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Cancel' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Discard' })).toBeVisible();

    // TODO: Test the prompt options to ensure they are working correctly
  });

  test.skip('should reward users with a GrowthCoin upon journal entry submission', async ({
    page
  }) => {
    // Check that users can submit journal entries easily and receive a GrowthCoin as a reward
    await page.getByRole('tab', { name: 'Morning Mindset' }).click();
    const entryForm = await page.getByLabel('editable markdown').first();
    await expect(entryForm).toBeVisible();
    await expect(entryForm).toHaveText('');
    await entryForm.fill('This is a test entry');
    await saveEntry(page);

    // Check for the GrowthCoin reward, max one per day
    await expect(page.getByText('You have earned a GrowthCoin!')).toBeVisible();
  });

  test.skip('should prompt users with the option to continue journaling after submission', async ({
    page
  }) => {
    // Ensure that users are prompted with the option to continue journaling after submission
    await page.getByRole('tab', { name: 'Morning Mindset' }).click();
    const entryForm = await page.getByLabel('editable markdown').first();
    await expect(entryForm).toBeVisible();
    await expect(entryForm).toHaveText('');
    await entryForm.fill('This is a test entry');
    await saveEntry(page);

    // Check for the continue journaling prompt
    await expect(
      page.getByText('Would you like to continue journaling?')
    ).toBeVisible(); //exact text may differ
  });

  test.skip('should display journal history in the activity section with search and filter functionality', async ({
    page
  }) => {
    // Confirm that the journal history is displayed in the activity section and can be searched and filtered
    await expect(page.getByRole('heading', { name: 'Activity' })).toBeVisible();
    await expect(
      page.getByPlaceholder('Search', { exact: true })
    ).toBeVisible();

    // Perform a search
    await page.getByPlaceholder('Search', { exact: true }).fill('test');
    await page.keyboard.press('Enter');

    // Check for search results
    await expect(page.locator('.MuiCardContent-root')).toContainText('test');

    // Check filter functionality
    await page.getByLabel('All').last().click();
    await page.getByRole('menuitem', { name: 'Morning Mindset' }).click();
    await expect(page.locator('.MuiCardContent-root')).toContainText(
      'Morning Mindset'
    );
  });

  test.skip('should allow sharing, editing, and deleting entries from the history', async ({
    page
  }) => {
    // Test the functionality for sharing, editing, and deleting entries from the history

    // Add a test entry to ensure there's an entry to work with
    await page.getByRole('tab', { name: 'Morning Mindset' }).click();
    const entryForm = await page.getByLabel('editable markdown').first();
    await expect(entryForm).toBeVisible();
    await expect(entryForm).toHaveText('');
    await entryForm.fill('This is a test entry');
    await saveEntry(page);

    // Share the entry
    await page.locator('.MuiCardContent-root').click();
    await page.getByRole('button', { name: 'Share' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByRole('button', { name: 'Copy link' }).click();
    await page.getByRole('button', { name: 'Close' }).click();

    // Edit the entry
    await page.getByRole('button', { name: 'Edit' }).click();
    await entryForm.fill('This is an edited test entry');
    await saveEntry(page);

    // Delete the entry
    await page.getByRole('button', { name: 'Delete' }).click();
    await page.getByRole('button', { name: 'Yes, delete entry' }).click();
    await waitForDelete(page);
    await expect(page.getByAltText('No Journal')).toBeVisible();
  });

  test.skip('should allow date-based navigation through the calendar feature', async ({
    page
  }) => {
    // Ensure the calendar feature allows for date-based navigation and that selecting a date filters the entries correctly

    // Open the calendar
    await page.getByRole('button', { name: 'Open calendar' }).click();

    // Select a date
    await page.getByRole('button', { name: '15' }).click();

    // Check if entries are filtered by the selected date
    await expect(page.locator('.MuiCardContent-root')).toContainText('July 15');
  });

  test.skip('should support search and filter functionalities on entries of the selected date', async ({
    page
  }) => {
    // Verify that search and filter functionalities work on the entries of the selected date

    // Open the calendar
    await page.getByRole('button', { name: 'Open calendar' }).click();

    // Select a date
    await page.getByRole('button', { name: '15' }).click();

    // Perform a search
    await page.getByPlaceholder('Search', { exact: true }).fill('test');
    await page.keyboard.press('Enter');

    // Check for search results
    await expect(page.locator('.MuiCardContent-root')).toContainText('test');

    // Check filter functionality
    await page.getByLabel('All').last().click();
    await page.getByRole('menuitem', { name: 'Morning Mindset' }).click();
    await expect(page.locator('.MuiCardContent-root')).toContainText(
      'Morning Mindset'
    );
  });

  test.skip('should display an icon or indicator for private journal entries', async ({
    page
  }) => {
    // Confirm that an icon or indicator is present to show the private nature of the journal

    // Add a private entry
    await page.getByRole('tab', { name: 'Morning Mindset' }).click();
    const entryForm = await page.getByLabel('editable markdown').first();
    await expect(entryForm).toBeVisible();
    await expect(entryForm).toHaveText('');
    await entryForm.fill('This is a private test entry');
    await page.getByRole('button', { name: 'Private' }).click();
    await saveEntry(page);

    // Check for the private icon or indicator
    await expect(page.locator('.MuiCardContent-root')).toContainText('Private');
  });

  test.skip('should support sharing functionality for selective entries', async ({
    page
  }) => {
    // Test the sharing functionality to ensure entries can be selectively shared

    // Add a test entry to ensure there's an entry to work with
    await page.getByRole('tab', { name: 'Morning Mindset' }).click();
    const entryForm = await page.getByLabel('editable markdown').first();
    await expect(entryForm).toBeVisible();
    await expect(entryForm).toHaveText('');
    await entryForm.fill('This is a test entry');
    await saveEntry(page);

    // Share the entry
    await page.locator('.MuiCardContent-root').click();
    await page.getByRole('button', { name: 'Share' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByRole('button', { name: 'Copy link' }).click();
    await page.getByRole('button', { name: 'Close' }).click();

    // Ensure the entry is shared successfully
    await expect(page.getByText('Link copied to clipboard')).toBeVisible();
  });
});
