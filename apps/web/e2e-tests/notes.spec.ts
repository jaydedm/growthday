import { test, expect, wait } from './fixtures-auth';

test.describe('Notes', () => {

  // Test for accessing notes
  test('should access notes page from header navigation', async ({ page }) => {
    // Ensure that users can access the Notes section from the header navigation
    await page.goto('/');
    await page.waitForURL('/');
    await page.waitForLoadState('domcontentloaded');
    await page.getByTestId('nav-notes').click();
    await page.waitForURL('/notes');
  });

  test.skip('should access notes page from profile', async ({ page }) => {
    // Ensure that users can access the Notes section from their profile
  });

  // Test for viewing notes
  test.skip('should view notes in an organized manner', async ({ page }) => {
    // Verify that users can view all their notes in an organized manner within a dedicated container
  });

  // Test for editing notes
  // The reason for skipping the below test is the snowball effect of the time it takes opensearch to index a note
  test.skip('should edit notes', async ({ page }) => {
    // Test that notes linked to specific app content are clearly identifiable and provide a direct navigation path to the referenced content
    // navigate to replay page and enter note
    await page.goto('/learn/replays/mel-robbins-on-confidence');
    await page.waitForURL('/learn/replays/mel-robbins-on-confidence');
    await page.waitForLoadState('domcontentloaded');
    await page.getByRole('textbox').click();
    await page.getByRole('textbox').fill('This is a note.');
    // the note saves on change, then we wait for the dynamo change to be picked up by opensearch
    // currently flaky at 15 seconds or less - TODO: Reduce latency as much as possible in ingestion pipeline
    await wait(15000);
    // navigate to the notes list
    await page.getByTestId('nav-notes').click();
    await wait(5000);
    // await expect(page.getByText('This is a note.')).toBeVisible();
    // click the note to make it editable
    await page.getByTestId('note-preview-container').click();
    // edit the note
    await page.locator('.mdxeditor-content').fill('This is an edited note.');
    await wait(2000);
    // navigate away
    await page.goto('/learn')
    await page.waitForURL('/learn');
    await page.waitForLoadState('domcontentloaded');
    // again, we need to wait for openapi to pick up on the change from dynamo
    // the edit is faster than create, but still flakes at less than 15 seconds
    await wait(15000);
    // navigate back and verify the edit mutation took
    await page.goto('notes');
    await page.waitForURL('/notes');
    await page.waitForLoadState('domcontentloaded');
    await wait(2000);
    await expect(page.getByText('This is an edited note.')).toBeVisible();
  });

  // Test for viewing notes with content links
  test('should view notes with content links', async ({ page }) => {
    // Test that notes linked to specific app content are clearly identifiable and provide a direct navigation path to the referenced content
  });

  // Test for filtering notes
  test('should filter notes by categories', async ({ page }) => {
    // Assess the functionality and efficiency of filtering notes by categories like Past Replays, Courses, Challenges, and Growth Groups
    // navigate to replay page and enter note
    await page.goto('/learn/replays/mel-robbins-on-confidence');
    await page.waitForURL('/learn/replays/mel-robbins-on-confidence');
    await page.waitForLoadState('domcontentloaded');
    await page.getByRole('textbox').click();
    await page.getByRole('textbox').fill('This is a note.');
    // the note saves on change, then we wait for the dynamo change to be picked up by opensearch
    // currently flaky at 15 seconds or less - TODO: Reduce latency as much as possible in ingestion pipeline
    await wait(15000);
    // navigate to the notes list
    await page.getByTestId('nav-notes').click();
    await page.waitForURL('/notes');
    await page.waitForLoadState('domcontentloaded');
    await expect(page.getByText('This is a note.')).toBeVisible();
    // filter out note by selecting daily fire notes
    await page.getByTestId('notes-filter-by-daily-fire-button').click();
    await expect(page.getByText('This is a note.')).not.toBeVisible();
    // note should come back to being visible when filtering by events
    await page.getByTestId('notes-filter-by-event-button').click();
    await wait(2000);
    await expect(page.getByText('This is a note.')).toBeVisible();
  });

  // Test for managing notes (pin, edit, delete)
  test.skip('should manage notes (pin, edit, delete)', async ({ page }) => {
    // Confirm that users can pin, edit, and delete notes effectively
  });

  // Test for accessing daily fire notes
  test('should access daily fire notes easily', async ({ page }) => {
    await page.goto('/');
    await page.waitForURL('/');
    // enter note
    await page.getByRole('tab', { name: 'Notes' }).first().click();
    await page.getByLabel('editable markdown').getByRole('paragraph').click();
    await page.getByLabel('editable markdown').fill('This is a daily fire note.');
    await wait(10000);
    await page.goto('/notes');
    await page.waitForURL('/notes');
    await page.getByTestId('notes-filter-by-daily-fire-button').click();
    await wait(2000);
    await expect(page.getByText('This is a daily fire note.')).toBeVisible();
  });

  // Test for accessing pinned notes
  test.skip('should access pinned notes easily', async ({ page }) => {
    // Check that pinned notes are easily accessible and can be managed (pinned/unpinned) directly from a dedicated section
  });

  // Test for auto-saving notes
  test.skip('should auto-save notes after a period of inactivity', async ({ page }) => {
    // Verify that notes are auto-saved after a period of inactivity
  });
});

