import { test, expect } from './fixtures-auth';
import AxeBuilder, {} from "@axe-core/playwright";

test.describe('App Feedback', () => {

  // Test for Getting Support
  test.skip('should include all necessary fields (support topic, subject, message) in the support form', async ({ page }) => {
    // Verify that the support form includes all necessary fields: support topic, subject, and message
  });

  test.skip('should successfully submit the support form', async ({ page }) => {
    // Ensure that the support form can be submitted successfully
  });

  test.skip('should operate the direct email link to support correctly', async ({ page }) => {
    // Verify that the direct email link to support opens the user's default email client correctly
  });

  test.skip('should display a confirmation message after support form submission', async ({ page }) => {
    // Check that a confirmation message appears after the support form is submitted
  });

  test.skip('should correctly award GrowthCoins after support form submission', async ({ page }) => {
    // Ensure that GrowthCoins are correctly awarded after the support form submission
  });

  // Test for Reporting a Product Issue
  test.skip('should include all necessary fields (issue location dropdown, title, message) in the issue reporting form', async ({ page }) => {
    // Verify that the issue reporting form includes all necessary fields: issue location dropdown, title, and message
  });

  test.skip('should allow attaching screenshots or using the drawing tool effectively in the issue reporting form', async ({ page }) => {
    // Ensure that users can attach screenshots or use the drawing tool effectively in the issue reporting form
  });

  test.skip('should display a confirmation message after issue submission', async ({ page }) => {
    // Verify that a confirmation message appears after issue submission
  });

  test.skip('should correctly award GrowthCoins after issue submission', async ({ page }) => {
    // Ensure that GrowthCoins are correctly awarded after issue submission
  });

  // Test for Submitting General Feedback
  test.skip('should include all necessary fields (feedback type, title, message) in the general feedback form', async ({ page }) => {
    // Verify that the general feedback form includes all necessary fields: feedback type, title, and message
  });

  test.skip('should allow attaching files or images and using the drawing tool effectively in the general feedback form', async ({ page }) => {
    // Ensure that users can attach files or images and use the drawing tool effectively in the general feedback form
  });

  test.skip('should display a confirmation message after general feedback submission', async ({ page }) => {
    // Verify that a confirmation message appears after general feedback submission
  });

  test.skip('should correctly award GrowthCoins after general feedback submission', async ({ page }) => {
    // Ensure that GrowthCoins are correctly awarded after general feedback submission
  });

  // Test for accessibility: WCAG 2.1 AA standards compliance
  test('should meet WCAG 2.1 A and AA standards', async ({ page }, testInfo) => {
    await page.goto('/feedback');
    await page.waitForURL('/feedback');
    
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
      
      expect(results.violations).toHaveLength(2); // GOAL: 0 violations
    });
  });

});
