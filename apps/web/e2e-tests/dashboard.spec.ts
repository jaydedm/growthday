import { test, expect } from './fixtures-auth';
import AxeBuilder, {} from "@axe-core/playwright";

test.describe('Dashboard', () => {

  //Test Dashboard accessibility
  // TODO: reduce flakiness
  test.skip('should meet WCAG 2.1 A and AA standards', async ({ page }, testInfo) => {
    await page.goto('/');
    await page.waitForURL('/');
    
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
      
      // TODO: The below assertion frequently flakes.  Investigating if dynamic imports or resource strain on workers is the cause. 
      expect(results.violations).toHaveLength(2); // GOAL: 0 violations
    });
  }); 

  // TODO: Remove flakiness
  test.skip('should load dashboard page', async ({ page }) => {
    // Verify that the dashboard page loads successfully
    await page.goto('/');
    await page.waitForURL('/');
    await expect(page.getByTestId('home-message')).toBeVisible();

    // await expect(page.getByLabel('Audio Player')).toBeVisible();
    // await expect(page.locator('[aria-label="Video Player"]')).toBeVisible();
  });
  
  // Test for basic navigation
  test.skip('should have clearly labeled sections for daily fire and featured video content', async ({ page }) => {
    // Verify that the dashboard includes clearly labeled sections for daily fire and featured video content
  });

  test.skip('should have consistent and understandable labels', async ({ page }) => {
    // Check if the labels are consistent and understandable
  });

  test.skip('should navigate to daily fire and featured video sections from any part of the dashboard', async ({ page }) => {
    // Ensure that users can navigate to the daily fire and featured video sections from any part of the dashboard
  });

  test.skip('should ensure navigation consistency on both web and mobile platforms', async ({ page }) => {
    // Test the navigation on both web and mobile platforms to ensure consistency
  });

  // Test for daily fire content display
  test.skip('should update daily fire content automatically every day', async ({ page }) => {
    // Verify that the daily fire content updates automatically every day
  });

  test.skip('should update content according to the users timezone', async ({ page }) => {
    // Check if the content updates according to the user’s timezone
  });

  test.skip('should play daily fire content using the native media player', async ({ page }) => {
    // Ensure that users can play the daily fire content using the native media player on their devices
  });

  // Test for featured video content display
  test.skip('should have a dedicated section for the featured video on the dashboard', async ({ page }) => {
    // Verify that there is a dedicated section for the featured video on the dashboard
  });

  test.skip('should play the featured video using the devices native media player', async ({ page }) => {
    // Check if the featured video is easy to play using the device's native media player
  });

  test.skip('should regularly update the selection of the featured video', async ({ page }) => {
    // Ensure that the selection of the featured video is updated regularly
  });

  // Test for commenting on media
  test.skip('should allow users to add comments to both daily fire and featured video content', async ({ page }) => {
    // Verify that users can add comments to both daily fire and featured video content
  });

  test.skip('should have an easily accessible and intuitive comment section', async ({ page }) => {
    // Check if the comment section is easily accessible and intuitive to use
  });

  test.skip('should display comments from other users', async ({ page }) => {
    // Test the visibility of comments from other users
  });

  // Test for liking media
  test.skip('should have a functional like button for both daily fire and featured video content', async ({ page }) => {
    // Verify that a like button is available and functional for both daily fire and featured video content
  });

  test.skip('should display the total number of likes on each piece of content', async ({ page }) => {
    // Test the visibility of the total number of likes on each piece of content
  });

  test.skip('should provide visual feedback when a user likes a piece of content', async ({ page }) => {
    // Check for visual feedback when a user likes a piece of content
  });

  // Test for adding notes to media
  test.skip('should allow users to add, edit, and delete notes on both daily fire and featured video content', async ({ page }) => {
    // Verify that users can add, edit, and delete notes on both daily fire and featured video content
  });

  test.skip('should ensure notes are private and only visible to the user who created them', async ({ page }) => {
    // Ensure that notes are private and only visible to the user who created them
  });

  test.skip('should ensure the note feature is accessible and easy to use from the media viewing screen', async ({ page }) => {
    // Test the accessibility and ease of use of the note feature from the media viewing screen
  });

  // Other tests
  test.skip('should load the dashboard quickly and stream media content smoothly', async ({ page }) => {
    // Performance Testing: Ensure that the dashboard loads quickly and media content streams smoothly without buffering
  });

  test.skip('should have an intuitive and user-friendly navigation and media interaction features', async ({ page }) => {
    // Usability Testing: Conduct user testing to assess the intuitiveness and user-friendliness of the navigation and media interaction features
  });

  test.skip('should secure user data, especially notes and comments', async ({ page }) => {
    // Security Testing: Verify that user data, especially notes and comments, are secure and not accessible by unauthorized users
  });

  test.skip('should function correctly across different browsers, devices, and operating systems', async ({ page }) => {
    // Compatibility Testing: Ensure that the dashboard functions correctly across different browsers, devices, and operating systems
  });

});
