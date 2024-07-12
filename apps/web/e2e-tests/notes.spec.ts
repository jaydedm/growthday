import { test, expect, wait, Page } from './fixtures-auth';
import { analyzeAccessibility } from './utils/analyzeAccessibility';
import * as Performance from './utils/evaluatePerformance';

/**
 * Retry assertion that a note is visible to account for opensearch indexing latency.
 * @param page browser page
 * @param path url to reload after each attempt
 * @param content the note content to assert for
 * @param interval the interval in which to timeout when note content isn't present
 * @param attemptMax max number attempts to make before test failure
 */
async function retryNoteVisibility(
  page: Page,
  path: string,
  content: string,
  interval: number,
  attemptMax: number
) {
  let notePresent = false;
  let attemptCount = 0;

  while (!notePresent && attemptCount < attemptMax) {
    attemptCount++;
    await page.goto(path);
    await page.waitForURL(path);
    await page.waitForLoadState('domcontentloaded');
    try {
      await expect(page.getByText(content)).toBeVisible({ timeout: interval });
      notePresent = true;
    } catch (e) {
      // prevent test failure on single iteration
    } finally {
      console.log(`note visibility attempt ${attemptCount} at approximately ${attemptCount * (interval / 1000)} seconds: `, String(notePresent));
    }
  }
}

test.describe('Notes', () => {

  // Test for accessing notes
  // TODO: Remove flakiness as part of GD3-520
  test.skip('should access notes page from header navigation', async ({ page }) => {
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
  // TODO: Remove flakiness as part of GD3-520
  test.skip('should edit notes', async ({ page }) => {
    // Test that notes linked to specific app content are clearly identifiable and provide a direct navigation path to the referenced content
    // navigate to replay page and enter note
    await page.goto('/learn/replays/mel-robbins-on-confidence');
    await page.waitForURL('/learn/replays/mel-robbins-on-confidence');
    await page.waitForLoadState('domcontentloaded');
    await page.getByRole('textbox').click();
    await page.getByRole('textbox').fill('This is a note.');
    await wait(2000);

    // retry note visibility to account for opensearch latency
    await retryNoteVisibility(page, '/notes', 'This is a note.', 2000, 10);

    await expect(page.getByText('This is a note.')).toBeVisible();
    
    // click the note to make it editable
    await page.getByTestId('note-preview-container').click();
    
    // edit the note
    await page.locator('.mdxeditor-content').fill('This is an edited note.');
    await wait(2000);

    // retry note visibility to account for opensearch latency
    await retryNoteVisibility(page, '/notes', 'This is an edited note.', 2000, 10);
    await expect(page.getByText('This is an edited note.')).toBeVisible();
  });

  // Test for viewing notes with content links
  test.skip('should view notes with content links', async ({ page }) => {
    // Test that notes linked to specific app content are clearly identifiable and provide a direct navigation path to the referenced content
  });

  // Test for filtering notes
  // TODO: Remove flakiness as part of GD3-520
  test.skip('should filter notes by categories', async ({ page }) => {
    // Assess the functionality and efficiency of filtering notes by categories like Past Replays, Courses, Challenges, and Growth Groups
    // navigate to replay page and enter note
    await page.goto('/learn/replays/mel-robbins-on-confidence');
    await page.waitForURL('/learn/replays/mel-robbins-on-confidence');
    await page.waitForLoadState('domcontentloaded');
    await page.getByRole('textbox').click();
    await page.getByRole('textbox').fill('This is a note.');
    await wait(2000);

    // retry note visibility to account for opensearch latency
    await retryNoteVisibility(page, '/notes', 'This is a note.', 2000, 10);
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
  // TODO: Remove flakiness as part of GD3-520
  test.skip('should access daily fire notes easily', async ({ page }) => {
    await page.goto('/');
    await page.waitForURL('/');
    // enter note
    await page.getByRole('tab', { name: 'Notes' }).first().click();
    await page.getByLabel('editable markdown').getByRole('paragraph').click();
    await page.getByLabel('editable markdown').fill('This is a daily fire note.');
    await wait(3000);

    // retry note visibility to account for opensearch latency
    await retryNoteVisibility(page, '/notes', 'This is a daily fire note.', 2000, 10);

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

  // Test for accessibility: WCAG 2.1 AA standards compliance
  test('should meet WCAG 2.1 A and AA standards', async ({ page }, testInfo) => {
    await page.goto('/notes');
    await page.waitForURL('/notes');
    
    await analyzeAccessibility(page, testInfo, 2);
  });

  //Performance Related tests
  test('should validate performance metrics for the notes page', async ({ page }) => {
    await page.goto('/notes');
  
    // Load time
    await test.step('Load time should be acceptable', async () => {
      await Performance.evaluateLoadTime(page, 5200); //TODO: Reduce
    });
  
    // Resource timing
    await test.step('Resource timing should be acceptable', async () => {
      await Performance.evaluateResourcePerformance(page, 1500); //TODO: Reduce
    });
  
    // Paint timing
    await test.step('Paint timing should be acceptable', async () => {
      await Performance.evaluatePaintTiming(page);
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

