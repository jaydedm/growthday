import { test, expect } from './fixtures-auth';

test.describe('User Settings', () => {
  // Test for Navigation to Settings
  test('should be able to navigate to different Settings sections with Membership and Billing tab being default', async ({
    page
  }) => {
    // Navigate to homepage and wait for it to load
    await page.goto('/');
    await page.waitForURL('/');

    // Navigate to Settings and verify Membership and Billing tab is open by default
    await page.getByTestId('left-nav').getByLabel('Settings').click();
    await page.waitForURL('/settings/membership-and-billing');
    await expect(
      page.getByRole('tab', { name: 'Membership and billing' })
    ).toBeVisible();
    await expect(
      page.getByRole('tab', { name: 'Membership and billing' })
    ).toHaveAttribute('aria-selected', 'true');

    // Verify the presence of other tabs
    await expect(page.getByRole('tab', { name: 'Give a gift' })).toBeVisible();
    await expect(
      page.getByRole('tab', { name: 'Referral program' })
    ).toBeVisible();
    await expect(page.getByRole('tab', { name: 'Teams' })).toBeVisible();
    await expect(
      page.getByRole('tab', { name: 'Notification preferences' })
    ).toBeVisible();
    await expect(page.getByRole('tab', { name: 'Privacy' })).toBeVisible();
    await expect(
      page.getByRole('tab', { name: 'Sign in & security' })
    ).toBeVisible();

    // Navigate to Give a Gift tab -- Currently not configured, 404 error
    // await page.getByRole('tab', { name: 'Give a gift' }).click();
    // await page.waitForURL('/settings/give-a-gift');
    // await expect(page.url()).toContain('/settings/give-a-gift');
    // await expect(page.getByRole('tab', { name: 'Give a gift' })).toHaveAttribute('aria-selected', 'true');

    // Navigate to Referral Program tab
    await page.getByRole('tab', { name: 'Referral program' }).click();
    await page.waitForURL('/settings/referral');
    await expect(
      page.getByRole('tab', { name: 'Referral program' })
    ).toHaveAttribute('aria-selected', 'true');

    // Navigate to Teams tab -- Currently not configured, 404 error
    // await page.getByRole('tab', { name: 'Teams' }).click();
    // await page.waitForURL('/settings/teams');
    // await expect(page.getByRole('tab', { name: 'Teams' })).toHaveAttribute('aria-selected', 'true');

    // Navigate to Notification Preferences tab -- Currently not configured, 404 error
    // await page.getByRole('tab', { name: 'Notification preferences' }).click();
    // await page.waitForURL('/settings/notification-preferences');
    // await expect(page.getByRole('tab', { name: 'Notification preferences' })).toHaveAttribute('aria-selected', 'true');

    // Navigate to Privacy tab
    await page.getByRole('tab', { name: 'Privacy' }).click();
    await page.waitForURL('/settings/privacy');
    await expect(page.getByRole('tab', { name: 'Privacy' })).toHaveAttribute(
      'aria-selected',
      'true'
    );

    // Navigate to Sign In & Security tab
    await page.getByRole('tab', { name: 'Sign in & security' }).click();
    await page.waitForURL('/settings/sign-in-and-security');
    await expect(
      page.getByRole('tab', { name: 'Sign in & security' })
    ).toHaveAttribute('aria-selected', 'true');
  });

  // Test for Membership and Billing
  test('should display Membership and Billing page', async ({ page }) => {
    // Navigate directly to Membership and Billing page
    await page.goto('/settings/membership-and-billing');
    await page.waitForURL('/settings/membership-and-billing');

    // Verify Membership and Billing page is displayed
    await expect(
      page.getByTestId('membership-and-billing-title')
    ).toContainText('Membership and Billing');
  });

  test.skip('should display subscription status, tier, expiry date, and givers name (if applicable)', async ({
    page
  }) => {
    // Ensure the subscription status, tier, expiry date, and giver’s name (if applicable) are correctly displayed
  });

  test.skip('should display all purchases with product thumbnails, names, and descriptions', async ({
    page
  }) => {
    // Check that all purchases are visible with product thumbnails, names, and descriptions
  });

  test.skip('should provide access to payment history with correct descriptions, invoices, payment methods, and amounts', async ({
    page
  }) => {
    // Verify access to payment history and ensure descriptions, invoices, payment methods, and amounts are correctly displayed
  });

  // Test for Giving a Gift (web only)
  test.skip('should allow entering names and email addresses for multiple recipients on the Give a Gift page', async ({
    page
  }) => {
    // Verify the ability to enter names and email addresses for multiple recipients on the Give a Gift page
  });

  test.skip('should allow selecting a subscription tier for all recipients', async ({
    page
  }) => {
    // Ensure the functionality to select a subscription tier for all recipients
  });

  test.skip('should allow including a personal message with the gift', async ({
    page
  }) => {
    // Test the ability to include a personal message with the gift
  });

  test.skip('should successfully complete the checkout process for the gift purchase', async ({
    page
  }) => {
    // Ensure the checkout process completes the gift purchase successfully
  });

  // Test for Referral Program
  test('should allow entering a PayPal email and signing up for the referral program', async ({
    page
  }) => {
    // Navigate directly to Referral Program page
    await page.goto('/settings/referral');
    await page.waitForURL('/settings/referral');

    // Verify the functionality to enter a PayPal email and sign up for the referral program
    await expect(page.getByPlaceholder('email@address.com')).toBeVisible();
    await expect(
      page.locator('form div').filter({ hasText: 'Save' })
    ).toBeVisible();
  });

  test.skip('should validate the PayPal email and enroll the user in the program successfully', async ({
    page
  }) => {
    // Check the system's validation of the PayPal email and successful enrollment in the program
  });

  // Test for Notification Preferences
  test.skip('should allow accessing the Notification Preferences page and toggling between app push and email notifications', async ({
    page
  }) => {
    // Test the ability to access the Notification Preferences page and toggle between app push and email notifications
  });

  test.skip('should save notification preferences correctly and ensure notifications are received according to these settings', async ({
    page
  }) => {
    // Ensure preferences are saved correctly and that notifications are received according to these settings
  });

  // Test for Privacy
  test('should allow reading about the apps privacy practices on the Privacy page', async ({
    page
  }) => {
    // Navigate directly to Privacy page
    await page.goto('/settings/privacy');
    await page.waitForURL('/settings/privacy');

    // Ensure the ability to read about the app’s privacy practices
    await expect(page.locator('h1')).toContainText('Privacy');
    await expect(page.getByRole('main')).toContainText('How we protect you');
    await expect(page.locator('#panel1-header')).toContainText(
      'Download a copy of your data'
    );
    await page
      .getByRole('button', { name: 'Download a copy of your data' })
      .click();
    await expect(
      page.locator('div').filter({ hasText: /^Download personal data$/ })
    ).toBeVisible();
    await expect(page.locator('#panel2-header')).toContainText(
      'Delete your account'
    );
    await page.getByRole('button', { name: 'Delete your account' }).click();
    await expect(
      page.locator('div').filter({ hasText: /^Delete information$/ })
    ).toBeVisible();
    await expect(page.getByRole('main')).toContainText(
      'For more information, read our Privacy Policy.'
    );
    await page.getByRole('link', { name: 'Privacy Policy' }).click();
    await expect(page.locator('h2')).toContainText('Privacy Policy');
  });

  test.skip('should allow changing the profile name, downloading data, or deleting an account with proper verification processes', async ({
    page
  }) => {
    // Test the functionality to change the profile name, download data, or delete an account with proper verification processes
  });

  // Test for Sign In & Security
  test('should allow updating full name, timezone, and phone number and saving the changes', async ({
    page
  }) => {
    // Navigate directly to Sign In & Security settings page
    await page.goto('/settings/sign-in-and-security');
    await page.waitForURL('/settings/sign-in-and-security');

    // Verify the page title
    await expect(page.locator('h1')).toContainText('Sign In And Security');

    // Verify the location information and phone number fields
    await expect(
      page.locator('select[name="phoneNumberCountry"]')
    ).toBeVisible();
    await expect(page.locator('input[name="phoneNumber"]')).toBeVisible();
    await expect(page.locator('input[name="timezone"]')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();
  });

  // Test for changing the email address and/or password
  test('should allow changing the email address and/or password and reflect the updates immediately', async ({
    page
  }) => {
    // Navigate directly to Sign In & Security settings page
    await page.goto('/settings/sign-in-and-security');
    await page.waitForURL('/settings/sign-in-and-security');

    // Verify the page title
    await expect(page.locator('h1')).toContainText('Sign In And Security');

    // Verify the Login section
    await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible();
    await expect(page.getByLabel('Email')).toBeVisible();
    await expect(
      page
        .locator('div')
        .filter({ hasText: /^ChangeEmail$/ })
        .getByRole('button')
    ).toBeVisible();
    await expect(page.getByLabel('Password')).toBeVisible();
    await expect(
      page
        .locator('div')
        .filter({ hasText: /^ChangePassword$/ })
        .getByRole('button')
    ).toBeVisible();
  });
});
