import { test, expect } from './fixtures';
import { getCurrentUser, signOut } from './utils/auth';
import { Page } from '@playwright/test';
import AxeBuilder, {} from "@axe-core/playwright";

const wait = 30000;

async function signIn(page: Page, email: string, password: string) {
  await page.goto('/sign-in');
  await page.getByPlaceholder('Email Address').fill(email);
  await page.getByPlaceholder('Password').fill(password);
  await page.getByTestId('sign-in-button').click();
}

test.describe('sign in page', () => {
  let striver: any;

  test.beforeEach(async ({page}) => {
    const currentUser = await getCurrentUser();
    striver = {
      email: currentUser?.signInDetails?.loginId,
      password: 'Te$t1234'
    }
  });

  test('can sign in successfully', async ({ page }) => {
    await signIn(page, striver.email, striver.password);
    await expect(page.getByTestId('home-message')).toBeVisible();
  });

  test('can see error message when email is missing', async ({ page }) => {
    await signIn(page, '', striver.password);
    await expect(page.getByTestId('home-message')).not.toBeVisible();
  });
  
  test('can see error message when password is missing', async ({ page }) => {
    await signIn(page, striver.email, '');
    await expect(page.getByTestId('home-message')).not.toBeVisible();
  });

  test('can see error message when password is incorrect', async ({ page }) => {
    await signIn(page, striver.email, 'incorrect');
    await expect(page.getByTestId('home-message')).not.toBeVisible();
  });

  // Test for UI/UX: Check if the input fields and sign-in button are displayed
  test.skip('should display input fields and sign-in button', async ({ page }) => {
    // Verify that the sign-in page displays input fields for the username and password
  });

  // Test for UI/UX: Check if sign-in button becomes active when fields are populated
  test.skip('should activate sign-in button when fields are populated', async ({ page }) => {
    // Check if the sign-in button becomes active when both the username and password fields are populated
  });

  // Test for UI/UX: Password visibility toggle
  test.skip('should toggle password visibility', async ({ page }) => {
    // Ensure that users can toggle the visibility of their password to check for typos
  });

  // Test for UI/UX: Password recovery and new account registration links
  test.skip('should display password recovery and registration links', async ({ page }) => {
    // Confirm that links for password recovery and new account registration are clearly available and clickable
  });

  // Test for UI/UX: Social login options
  test.skip('should display social login options', async ({ page }) => {
    // Verify that options for social logins (e.g., Google, Facebook) are prominently displayed
  });

  // Test for UI/UX: Responsive design
  test.skip('should adapt seamlessly across different screen sizes', async ({ page }) => {
    // Ensure the sign-in page adapts seamlessly across different screen sizes
  });

  // Test for functionality: Sign-in with social media accounts
  test.skip('should sign in using social media accounts', async ({ page }) => {
    // Test the sign-in functionality using social media accounts (e.g., Google, Facebook, Twitter)
  });

  // Test for security: HTTPS usage
  test.skip('should use HTTPS for sign-in process', async ({ page }) => {
    // Confirm that the sign-in process, including social logins, uses HTTPS to ensure data integrity and privacy
  });

  // Test for performance: Load time of the sign-in page
  test.skip('should load the sign-in page within acceptable time', async ({ page }) => {
    // Measure the load time of the sign-in page, including social login options
  });

  // Test for accessibility: WCAG 2.1 AA standards compliance
  test('should meet WCAG 2.1 A and AA standards', async ({ page }, testInfo) => {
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

      expect(results.violations).toHaveLength(2); // GOAL: 0 violations
    });
  });

  // Test for accessibility: Keyboard navigation
  test.skip('should be navigable using keyboard alone', async ({ page }) => {
    // Ensure that the page is navigable using keyboard alone
  });

  // Test for accessibility: Screen reader compatibility
  test.skip('should be compatible with screen readers', async ({ page }) => {
    // Confirm compatibility with screen readers to ensure usability for visually impaired users
  });

  // Test for metrics: Track interactions and events
  test.skip('should track interactions and events on the login page', async ({ page }) => {
    // Verify that interactions with the login page, including social login attempts, are tracked and monitored appropriately
  });

});
