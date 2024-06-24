import { Page } from 'playwright-core';
import { test, expect } from './fixtures-unauth';
import { isSignupRequest, signUp } from './utils/auth';
import AxeBuilder from '@axe-core/playwright';

function checkIfSignupRequestMade(
  page: Page,
  requestMade: { current: boolean }
) {
  page.on('request', async (request) => {
    if (isSignupRequest(request)) {
      requestMade.current = true;
    }
  });
}

test.describe('User Signup Flow', () => {
  test('user can sign up successfully', async ({ page, userData }) => {
    await page.goto('/sign-up');
    await page.getByPlaceholder('Email Address').fill(userData.email);
    await page.getByPlaceholder('Password').fill(userData.password);
    await page.getByTestId('sign-up-button').click();
    await page.waitForURL('/plan');
  });

  test('sign-up with missing email and password shows error', async ({
    page,
  }) => {
    const requestMade = { current: false };
    checkIfSignupRequestMade(page, requestMade);

    await page.goto('/sign-up');
    await page.getByTestId('sign-up-button').click();

    await page.waitForTimeout(1000); // wait for making sure no network request is made
    expect(requestMade.current).toBeFalsy();

    const errorMessage = page.getByText('Required');
    await expect(errorMessage).toHaveCount(2);
  });

  test('sign-up with invalid email format shows error', async ({ page }) => {
    const requestMade = { current: false };
    checkIfSignupRequestMade(page, requestMade);

    await page.goto('/sign-up');
    await page.getByPlaceholder('Email Address').fill('invalid-email');
    await page.getByTestId('sign-up-button').click();

    await page.waitForTimeout(1000); // wait for making sure no network request is made
    expect(requestMade.current).toBeFalsy();

    const errorMessage = page.getByText('Should be a valid email address');
    await expect(errorMessage).toBeVisible();
  });

  test('sign-up with invalid password shows error', async ({
    page,
    userData,
  }) => {
    const requestMade = { current: false };
    checkIfSignupRequestMade(page, requestMade);

    await page.goto('/sign-up');
    await page.getByPlaceholder('Email Address').fill(userData.email);
    await page.getByPlaceholder('Password').fill('invalid-password');
    await page.getByTestId('sign-up-button').click();

    await page.waitForTimeout(1000); // wait for making sure no network request is made
    expect(requestMade.current).toBeFalsy();

    const errorMessage = page.getByText(
      'Choose a password with at least 8 characters. Choose a mixture of upper and lower case letters, numbers, and symbols.'
    );
    await expect(errorMessage).toBeVisible();
  });

  test('sign-up with an existing email shows error', async ({
    page,
    userData,
  }) => {
    await signUp(userData.email, userData.password);
    userData.isSignedIn = true;

    await page.goto('/sign-up');
    await page.getByPlaceholder('Email Address').fill(userData.email);
    await page.getByPlaceholder('Password').fill(userData.password);
    await page.getByTestId('sign-up-button').click();
    const errorMessage = page.getByText(
      'An account with this email already exists.'
    );
    await expect(errorMessage).toBeVisible();
  });

  // Test for verifying the visibility and accessibility of the email entry form
  test.skip('should display email entry form', async ({ page }) => {
    // Verify that the email entry form is visible and accessible on the sign-up page
  });

  // Test for social sign-in integration: Google and Facebook options visibility
  test.skip('should display social sign-in options', async ({ page }) => {
    // Check that options to sign up using Google and Facebook are visible and accessible on the sign-up page
  });

  // Test for social sign-in integration: Redirects to Google/Facebook for authentication
  test.skip('should redirect to Google/Facebook for authentication', async ({
    page,
  }) => {
    // Verify that clicking on the Google or Facebook sign-up options redirects the user to the respective platform for authentication
  });

  // Test for social sign-in integration: Handling denied permissions
  test.skip('should handle denied permissions gracefully', async ({ page }) => {
    // Test error handling and user feedback for denied permissions or other authentication issues
  });

  // Test for placeholder payment page navigation
  test.skip('should navigate to placeholder payment page after email opt-in', async ({
    page,
  }) => {
    // Verify that users are redirected to a placeholder payment page after email opt-in
  });

  // Test for accessing upsell opportunities
  test.skip('should navigate to placeholder upsell page after payment step', async ({
    page,
  }) => {
    // Ensure that users are directed to a placeholder upsell page after the payment step
  });

  // Test for completing user profile: Email sign-ups
  test.skip('should complete user profile for email sign-ups', async ({
    page,
  }) => {
    // Confirm that the profile completion form includes all required fields (full name, phone number, password) for email sign-ups
  });

  // Test for completing user profile: Social sign-ins
  test.skip('should complete user profile for social sign-ins', async ({
    page,
  }) => {
    // Ensure that the form requests the name and phone number, pre-filling where possible, for social sign-ins
  });

  // Test for successful submission of profile completion form
  test.skip('should successfully submit profile completion form', async ({
    page,
  }) => {
    // Check that a successful submission leads to a confirmation message and redirects the user to their GrowthDay dashboard
  });

  // Test for accessibility: WCAG 2.1 AA standards compliance
  // TODO: Remove flakiness by reducing the surrounding calls to navigation
  test.skip('should meet WCAG 2.1 A and AA standards', async ({ page }, testInfo) => {
    await page.goto('/sign-up');
    await page.waitForURL('/sign-up');
    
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
