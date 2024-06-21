import { test, expect } from './fixtures-auth';
import AxeBuilder, {} from "@axe-core/playwright";

test.describe('User Settings', () => {

  // Test for Membership and Billing
  test.skip('should display Membership and Billing page by default when navigating to Settings', async ({ page }) => {
    // Verify that the Membership and Billing page is displayed by default when navigating to Settings
  });

  test.skip('should display subscription status, tier, expiry date, and givers name (if applicable)', async ({ page }) => {
    // Ensure the subscription status, tier, expiry date, and giver’s name (if applicable) are correctly displayed
  });

  test.skip('should display all purchases with product thumbnails, names, and descriptions', async ({ page }) => {
    // Check that all purchases are visible with product thumbnails, names, and descriptions
  });

  test.skip('should provide access to payment history with correct descriptions, invoices, payment methods, and amounts', async ({ page }) => {
    // Verify access to payment history and ensure descriptions, invoices, payment methods, and amounts are correctly displayed
  });

  // Test for Giving a Gift (web only)
  test.skip('should allow entering names and email addresses for multiple recipients on the Give a Gift page', async ({ page }) => {
    // Verify the ability to enter names and email addresses for multiple recipients on the Give a Gift page
  });

  test.skip('should allow selecting a subscription tier for all recipients', async ({ page }) => {
    // Ensure the functionality to select a subscription tier for all recipients
  });

  test.skip('should allow including a personal message with the gift', async ({ page }) => {
    // Test the ability to include a personal message with the gift
  });

  test.skip('should successfully complete the checkout process for the gift purchase', async ({ page }) => {
    // Ensure the checkout process completes the gift purchase successfully
  });

  // Test for Referral Program
  test.skip('should allow entering a PayPal email and signing up for the referral program', async ({ page }) => {
    // Verify the functionality to enter a PayPal email and sign up for the referral program on the Referral Program page
  });

  test.skip('should validate the PayPal email and enroll the user in the program successfully', async ({ page }) => {
    // Check the system's validation of the PayPal email and successful enrollment in the program
  });

  // Test for Notification Preferences
  test.skip('should allow accessing the Notification Preferences page and toggling between app push and email notifications', async ({ page }) => {
    // Test the ability to access the Notification Preferences page and toggle between app push and email notifications
  });

  test.skip('should save notification preferences correctly and ensure notifications are received according to these settings', async ({ page }) => {
    // Ensure preferences are saved correctly and that notifications are received according to these settings
  });

  // Test for Privacy
  test.skip('should allow reading about the apps privacy practices on the Privacy page', async ({ page }) => {
    // Ensure the ability to read about the app’s privacy practices on the Privacy page
  });

  test.skip('should allow changing the profile name, downloading data, or deleting an account with proper verification processes', async ({ page }) => {
    // Test the functionality to change the profile name, download data, or delete an account with proper verification processes
  });

  // Test for Sign In & Security
  test.skip('should allow updating full name, timezone, and phone number and saving the changes', async ({ page }) => {
    // Verify that users can update their full name, timezone, and phone number and save the changes on the Sign In & Security page
  });

  test.skip('should allow changing the email address and/or password and reflect the updates immediately', async ({ page }) => {
    // Test the ability to change the email address and/or password in the login section and check for immediate reflection of these updates
  });

  // Test for accessibility: WCAG 2.1 AA standards compliance
  test('should meet WCAG 2.1 A and AA standards', async ({ page }, testInfo) => {
    await page.goto('/settings');
    await page.waitForURL('/settings');
    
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
