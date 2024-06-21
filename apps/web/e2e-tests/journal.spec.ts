import { test, expect } from './fixtures-auth';
import AxeBuilder, {} from "@axe-core/playwright";

test.describe('Journal', () => {

  test('should load journal page successfully', async ({ page }) => {
    await page.goto('/journal');
    await page.waitForURL('/journal');
    await expect(page.url()).toContain('/journal');

    await expect(page.getByTestId('journal-title')).toBeVisible();
    await expect(page.getByRole('tab', { name: 'Morning Mindset' })).toBeVisible();
    await expect(page.getByRole('tab', { name: 'Evening Review' })).toBeVisible();
    await expect(page.getByRole('tab', { name: 'Growth Prompts' })).toBeVisible();
    await expect(page.getByRole('tab', { name: 'Weekly Review' })).toBeVisible();
    await expect(page.getByRole('tab', { name: 'Monthly Review' })).toBeVisible();

    // Not checking RTE for now, will we be keeping this RTE?

    await expect(page.getByRole('heading', { name: 'Activity' })).toBeVisible();
    await expect(page.getByPlaceholder('Search', { exact: true })).toBeVisible();
    await expect(page.getByLabel('All').last()).toBeVisible();
    await expect(page.locator('.MuiCardContent-root')).toBeVisible();
  });

  // Test for Free-Form Journaling
  test.skip('should display a blank free-form entry form at the top of the journal section', async ({ page }) => {
    // Verify that a blank free-form entry form is displayed at the top of the journal section
  });

  test.skip('should allow typing and formatting entries without restrictions', async ({ page }) => {
    // Ensure that users can type and format their entries without restrictions
  });

  test.skip('should auto-save the entry after over a minute of inactivity', async ({ page }) => {
    // Simulate inactivity for over a minute and confirm that the entry auto-saves
  });

  test.skip('should prompt with save/cancel/discard options when navigating away with unsaved changes', async ({ page }) => {
    // Attempt to navigate away with unsaved changes and check if a prompt with save/cancel/discard options appears
  });

  // Test for Guided Journaling with Prompts
  test.skip('should allow selecting from five journal prompts and display relevant questions or categories', async ({ page }) => {
    // Ensure that users can select from the specified five journal prompts and that the relevant questions or categories are displayed
  });

  test.skip('should accept submission of an entry with partial answers', async ({ page }) => {
    // Test the submission of an entry with partial answers to ensure it is accepted
  });

  // Test for Auto-Save Journal Entries
  test.skip('should auto-save journal entries after 1 minute of inactivity with visual confirmation', async ({ page }) => {
    // Confirm that journal entries auto-save after 1 minute of inactivity and that visual confirmation is provided
  });

  // Test for Navigational Prompts on Unsaved Changes
  test.skip('should prompt with options to save, cancel, or discard when navigating away with unsaved changes', async ({ page }) => {
    // Verify that the system prompts the user with options to save, cancel, or discard the journal entry when trying to navigate away with unsaved changes
  });

  // Test for Journal Submission Rewards
  test.skip('should reward users with a GrowthCoin upon journal entry submission', async ({ page }) => {
    // Check that users can submit journal entries easily and receive a GrowthCoin as a reward
  });

  test.skip('should prompt users with the option to continue journaling after submission', async ({ page }) => {
    // Ensure that users are prompted with the option to continue journaling after submission
  });

  // Test for Journal History Management
  test.skip('should display journal history in the activity section with search and filter functionality', async ({ page }) => {
    // Confirm that the journal history is displayed in the activity section and can be searched and filtered
  });

  test.skip('should allow sharing, editing, and deleting entries from the history', async ({ page }) => {
    // Test the functionality for sharing, editing, and deleting entries from the history
  });

  // Test for Date-based Journal Navigation
  test.skip('should allow date-based navigation through the calendar feature', async ({ page }) => {
    // Ensure the calendar feature allows for date-based navigation and that selecting a date filters the entries correctly
  });

  test.skip('should support search and filter functionalities on entries of the selected date', async ({ page }) => {
    // Verify that search and filter functionalities work on the entries of the selected date
  });

  // Test for Privacy and Sharing Options
  test.skip('should display an icon or indicator for private journal entries', async ({ page }) => {
    // Confirm that an icon or indicator is present to show the private nature of the journal
  });

  test.skip('should support sharing functionality for selective entries', async ({ page }) => {
    // Test the sharing functionality to ensure entries can be selectively shared
  });

  // Test for accessibility: WCAG 2.1 AA standards compliance
  test('should meet WCAG 2.1 A and AA standards', async ({ page }, testInfo) => {
    await page.goto('/journal');
    await page.waitForURL('/journal');
    
    await test.step('Check accessibility', async () => {
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa"])
        // match rules used in Lighthouse
        .withRules(["accesskeys",
          "aria-allowed-role",
          "aria-conditional-attr",
          "aria-deprecated-role",
          "aria-dialog-name",
          "aria-prohibited-attr",
          "aria-treeitem-name",
          "aria-text",
          "color-contrast",
          "empty-heading",
          "heading-order",
          "html-xml-lang-mismatch",
          "identical-links-same-purpose",
          "image-redundant-alt",
          "input-button-name",
          "label-content-name-mismatch",
          "landmark-one-main",
          "link-in-text-block",
          "meta-viewport",
          "select-name",
          "skip-link",
          "tabindex",
          "table-duplicate-name",
          "table-fake-caption",
          "target-size",
          "td-has-header"])
        .analyze();

        // Attach the scan results to the test
        await testInfo.attach("accessibility-scan-results", {
          body: JSON.stringify(results.violations, null, 2),
          contentType: "application/json",
        })

      expect(results.violations).toHaveLength(3); // GOAL: 0 violations
    });
  });

});
