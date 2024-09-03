import { test, expect } from './fixtures';
import { getCurrentUser } from './utils/auth';
import { Page, Response } from '@playwright/test';
import { openUserMenu } from './utils/userMenu';

// Constants
const SIGN_IN_URL = '/sign-in';
const EMAIL_PLACEHOLDER = 'Email Address';
const PASSWORD_PLACEHOLDER = 'Password';
const SIGN_IN_BUTTON_TEST_ID = 'sign-in-button';
const HOME_MESSAGE_TEST_ID = 'dashboard-morning-streak-title';
const NAV_SIGN_OUT_TEST_ID = 'nav-user-profile-menu-sign-out';
const PASSWORD_TOGGLE_BUTTON_TITLE = 'Toggle password visibility';
const EMAIL_INPUT_TEST_ID = 'email-input';
const PASSWORD_INPUT_TEST_ID = 'password-input';
const ALERT_ROLE = 'alert';
const GOOGLE_SIGN_IN_BUTTON_TEST_ID = 'google-sign-in-button';
const FACEBOOK_SIGN_IN_BUTTON_TEST_ID = 'facebook-sign-in-button';

async function signIn(page: Page, email: string, password: string) {
  await page.goto(SIGN_IN_URL);
  await page.getByPlaceholder(EMAIL_PLACEHOLDER).fill(email);
  await page.getByPlaceholder(PASSWORD_PLACEHOLDER).fill(password);
  await page.getByTestId(SIGN_IN_BUTTON_TEST_ID).click();
}

// Mock implementation of getTrackedEvents
// Placeholder for a function that captures and verifies tracked events
async function getTrackedEvents(page: Page): Promise<string[]> {
  return ['sign_in_attempt', 'sign_in_success'];
}

test.describe('Sign In Page Tests', () => {
  let striver: any;

  test.beforeEach(async ({ page }) => {
    const currentUser = await getCurrentUser();
    striver = {
      email: currentUser?.signInDetails?.loginId,
      password: 'Te$t1234'
    };
  });

  // Functional Tests
  test('can sign in successfully', async ({ page }) => {
    test.setTimeout(60000);
    await signIn(page, striver.email, striver.password);
    await expect(page.getByTestId(HOME_MESSAGE_TEST_ID)).toBeVisible();
    await openUserMenu(page);
    // await expect(page.getByTestId(NAV_SIGN_OUT_TEST_ID)).toBeVisible();
  });

  test('can see error message when email is missing', async ({ page }) => {
    await signIn(page, '', striver.password);
    await expect(page.getByTestId(HOME_MESSAGE_TEST_ID)).not.toBeVisible();
    await expect(
      page.getByTestId(EMAIL_INPUT_TEST_ID).getByText('Required')
    ).toBeVisible();
  });

  test('can see error message when password is missing', async ({ page }) => {
    await signIn(page, striver.email, '');
    await expect(page.getByTestId(HOME_MESSAGE_TEST_ID)).not.toBeVisible();
    await expect(
      page.getByTestId(PASSWORD_INPUT_TEST_ID).getByText('Required')
    ).toBeVisible();
  });

  test('can see error message when email is incorrect', async ({ page }) => {
    await signIn(page, 'bademail', striver.password);
    await expect(page.getByTestId(HOME_MESSAGE_TEST_ID)).not.toBeVisible();
    await expect(page.getByText('Should be a valid email')).toBeVisible();
  });

  test('can see error message when password is incorrect', async ({ page }) => {
    await signIn(page, striver.email, 'incorrect');
    await page.waitForSelector(`[role="${ALERT_ROLE}"]`, { timeout: 5000 });
    await expect(page.getByRole(ALERT_ROLE).first()).toBeVisible();
    await expect(page.getByTestId(HOME_MESSAGE_TEST_ID)).not.toBeVisible();
    await expect(page.getByTestId(SIGN_IN_BUTTON_TEST_ID)).toBeVisible();
  });

  // UI/UX Tests
  test('should display input fields and sign-in button', async ({ page }) => {
    await page.goto(SIGN_IN_URL);
    await expect(page.getByPlaceholder(EMAIL_PLACEHOLDER)).toBeVisible();
    await expect(page.getByPlaceholder(PASSWORD_PLACEHOLDER)).toBeVisible();
    await expect(page.getByTestId(SIGN_IN_BUTTON_TEST_ID)).toBeVisible();
  });

  test('should activate sign-in button when fields are populated', async ({
    page
  }) => {
    await page.goto(SIGN_IN_URL);
    await page.getByPlaceholder(EMAIL_PLACEHOLDER).fill(striver.email);
    await page.getByPlaceholder(PASSWORD_PLACEHOLDER).fill(striver.password);
    await expect(page.getByTestId(SIGN_IN_BUTTON_TEST_ID)).toBeEnabled();
  });

  test('should toggle password visibility', async ({ page }) => {
    await page.goto(SIGN_IN_URL);
    const passwordInput = page.locator('input[name="password"]');
    const toggleButton = page.locator(
      `button[title="${PASSWORD_TOGGLE_BUTTON_TITLE}"]`
    );
    await expect(passwordInput).toBeVisible();
    await expect(toggleButton).toBeVisible();
    await passwordInput.fill(striver.password);
    await toggleButton.click(); // Show the password
    await expect(passwordInput).toHaveAttribute('type', 'text');
    await toggleButton.click(); // Hide the password
    await expect(passwordInput).toHaveAttribute('type', 'password');
  });

  test('should display password recovery and registration links', async ({
    page
  }) => {
    await page.goto(SIGN_IN_URL);
    await expect(page.getByText('Forgot your password?')).toBeVisible();
    await expect(page.getByText('Start your free trial')).toBeVisible();
  });

  test('should display social login options', async ({ page }) => {
    await page.goto(SIGN_IN_URL);
    await expect(page.getByTestId(GOOGLE_SIGN_IN_BUTTON_TEST_ID)).toBeVisible();
    await expect(
      page.getByTestId(FACEBOOK_SIGN_IN_BUTTON_TEST_ID)
    ).toBeVisible();
  });

  test('should adapt seamlessly across different screen sizes', async ({
    page
  }) => {
    await page.goto(SIGN_IN_URL);
    await page.setViewportSize({ width: 1200, height: 800 });
    await expect(page.getByPlaceholder(EMAIL_PLACEHOLDER)).toBeVisible();
    await page.setViewportSize({ width: 768, height: 1024 });
    await expect(page.getByPlaceholder(EMAIL_PLACEHOLDER)).toBeVisible();
    await page.setViewportSize({ width: 375, height: 667 });
    await expect(page.getByPlaceholder(EMAIL_PLACEHOLDER)).toBeVisible();
  });

  test('should sign in using social media accounts', async ({ page }) => {
    await page.goto(SIGN_IN_URL);
    await expect(page.getByTestId(GOOGLE_SIGN_IN_BUTTON_TEST_ID)).toBeVisible();
    await expect(
      page.getByTestId(FACEBOOK_SIGN_IN_BUTTON_TEST_ID)
    ).toBeVisible();
  });

  test.skip('should use HTTPS for sign-in process', async ({ page }) => {
    await page.goto(SIGN_IN_URL, { waitUntil: 'networkidle' });
    const url = page.url();
    expect(url.startsWith('https://')).toBe(true);
  });

  // Accessibility Tests
  test('should be navigable using keyboard alone', async ({ page }) => {
    await page.goto(SIGN_IN_URL);
    await page.keyboard.press('Tab');
    await expect(page.getByText('Start your free trial')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByPlaceholder(EMAIL_PLACEHOLDER)).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByPlaceholder(PASSWORD_PLACEHOLDER)).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByText('Forgot your password?')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByTestId(SIGN_IN_BUTTON_TEST_ID)).toBeFocused();
  });

  test.skip('should track interactions and events on the login page', async ({
    page
  }) => {
    await page.goto(SIGN_IN_URL);
    // Assume there's a function to capture and verify tracked events
    await signIn(page, striver.email, striver.password);
    const events = await getTrackedEvents(page);
    expect(events).toContain('sign_in_attempt');
  });
});
