import { test, expect } from './fixtures-auth';

async function wait(ms: number = 500) {
  return await new Promise(r => setTimeout(r, ms));
}

test.describe('notes page', () => {

  test.skip('create, read, update, delete replay notes', async ({ page }) => {

    await page.goto('/learn/replays/alex-ortner-on-leadership');
    await expect(page).toHaveTitle(/Alex Ortner on Tapping into Leadership/);
    
    // create the first note
    const editorInput = await page.locator('#react-quill div').nth(2);
    await editorInput.click();
    await editorInput.fill('First Test Note');
    await page.locator('div').filter({ hasText: /^Save$/ }).click();
    await expect(page.getByText('First Test Note').nth(1)).toBeVisible({ timeout: 10000 });
    
    await wait(1000);

    // create the second note
    await editorInput.click();
    await editorInput.fill('Second Test Note');
    await page.locator('div').filter({ hasText: /^Save$/ }).click();
    await expect(page.getByText('Second Test Note').nth(1)).toBeVisible();

    await wait(1000);
    
    // starts to edit the first note and cancels
    await page.getByTestId('MoreVertIcon').nth(0).click();
    await page.getByRole('menuitem', { name: 'Edit' }).click();
    await page.getByRole('button', { name: 'Cancel' }).click();
    await expect(page.getByText('First Test Note')).toBeVisible();

    await wait(1000);

    // edit the first note
    await page.getByTestId('MoreVertIcon').nth(0).click();
    await page.getByRole('menuitem', { name: 'Edit' }).click();
    await page.locator('div').filter({ hasText: /^First Test Note$/ }).nth(1).fill('First Test Note Edited');
    await page.getByRole('button', { name: 'Update' }).click();
    await expect(page.getByText('First Test Note Edited')).toBeVisible();

    await wait(1000);

    // delete the first note
    await page.getByTestId('MoreVertIcon').nth(0).click();
    await page.getByRole('menuitem', { name: 'Delete' }).click();
    await expect(page.getByText('First Test Note Edited')).not.toBeVisible();

    await wait(1000);

    // navigate away and back
    await page.goto('/');
    await expect(page).toHaveTitle(/GrowthDay Personal Development/);
    await page.goto('/learn/replays/alex-ortner-on-leadership');
    await expect(page).toHaveTitle(/Alex Ortner on Tapping into Leadership/);
    await expect(page.getByText('Second Test Note')).toBeVisible();

    // delete the second note
    await page.getByTestId('MoreVertIcon').nth(0).click();
    await page.getByRole('menuitem', { name: 'Delete' }).click();
    await expect(page.getByText('Second Test Note')).not.toBeVisible();
  });
  
  test.skip('create, read, update, delete course notes', async ({ page }) => {
    await page.goto('/learn/courses/reignite-your-life-with-brendon-burchard/breaking-through-bad-habits');
    await expect(page).toHaveTitle(/Breaking Through: Bad Habits/);
    await page.getByRole('tab', { name: 'Notes' }).click();

    // create the first note
    const editorInput = await page.locator('#react-quill div').nth(2);
    await editorInput.click();
    await editorInput.fill('First Test Note');
    await page.locator('div').filter({ hasText: /^Save$/ }).click();
    await page.getByRole('button', { name: 'Breaking Through: Bad Habits' }).click();
    await expect(page.getByText('First Test Note').nth(1)).toBeVisible();
    
    await wait(1000);

    // create the second note
    await editorInput.click();
    await editorInput.fill('Second Test Note');
    await page.locator('div').filter({ hasText: /^Save$/ }).click();
    await expect(page.getByText('Second Test Note').nth(1)).toBeVisible();

    await wait(1000);
    
    // starts to edit the first note and cancels
    await page.getByTestId('MoreVertIcon').nth(0).click();
    await page.getByRole('menuitem', { name: 'Edit' }).click();
    await page.getByRole('button', { name: 'Cancel' }).click();
    await expect(page.getByText('First Test Note')).toBeVisible();

    await wait(1000);

    // edit the first note
    await page.getByTestId('MoreVertIcon').nth(0).click();
    await page.getByRole('menuitem', { name: 'Edit' }).click();
    await page.locator('div').filter({ hasText: /^First Test Note$/ }).nth(1).fill('First Test Note Edited');
    await page.getByRole('button', { name: 'Update' }).click();
    await expect(page.getByText('First Test Note Edited')).toBeVisible();

    await wait(1000);

    // delete the first note
    await page.getByTestId('MoreVertIcon').nth(0).click();
    await page.getByRole('menuitem', { name: 'Delete' }).click();
    await expect(page.getByText('First Test Note Edited')).not.toBeVisible();

    await wait(1000);

    // navigate away and back
    await page.goto('/');
    await expect(page).toHaveTitle(/GrowthDay Personal Development/);
    await page.goto('/learn/courses/reignite-your-life-with-brendon-burchard/breaking-through-bad-habits');
    await expect(page).toHaveTitle(/Breaking Through: Bad Habits/);
    await page.getByRole('tab', { name: 'Notes' }).click();
    await page.getByRole('button', { name: 'Breaking Through: Bad Habits' }).click();
    await expect(page.getByText('Second Test Note')).toBeVisible();

    // delete the second note
    await page.getByTestId('MoreVertIcon').nth(0).click();
    await page.getByRole('menuitem', { name: 'Delete' }).click();
    await expect(page.getByText('Second Test Note')).not.toBeVisible();
  });

  // Test for accessing notes
  test.skip('should access notes from header and profile', async ({ page }) => {
    // Ensure that users can access the Notes section from both the header bar and their profile
  });

  // Test for viewing notes
  test.skip('should view notes in an organized manner', async ({ page }) => {
    // Verify that users can view all their notes in an organized manner within a dedicated container
  });

  // Test for viewing notes with content links
  test.skip('should view notes with content links', async ({ page }) => {
    // Test that notes linked to specific app content are clearly identifiable and provide a direct navigation path to the referenced content
  });

  // Test for filtering notes
  test.skip('should filter notes by categories', async ({ page }) => {
    // Assess the functionality and efficiency of filtering notes by categories like Past Replays, Courses, Challenges, and Growth Groups
  });

  // Test for managing notes (pin, edit, delete)
  test.skip('should manage notes (pin, edit, delete)', async ({ page }) => {
    // Confirm that users can pin, edit, and delete notes effectively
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

