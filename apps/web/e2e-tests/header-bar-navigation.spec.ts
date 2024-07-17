import { test, expect } from './fixtures-auth';

test.describe('Header Bar Navigation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForURL('/');
    await page.waitForLoadState('domcontentloaded');
  });

  // Test for presence of correct elements on the app header
  test('should display expected app header elements', async ({ page }) => {
    // should display GrowthDay logo on the far left of the top navigation bar
    await expect(page.getByTestId('app-header-logo-button')).toBeVisible();

    // should display the AI button and functional link
    await expect(page.locator('#brendon-ai-button')).toBeVisible();
    const aiLink = await page.locator('#brendon-ai-button');
    await expect(aiLink).toHaveAttribute('href', '/ai/brendon');

    // should display color mode switcher
    await expect(page.locator('#color-mode-toggle')).toBeVisible();

    // should display notes link
    await expect(page.getByTestId('nav-notes')).toBeVisible();
    const notesLink = await page.locator('[data-testid="nav-notes"]');
    await expect(notesLink).toHaveAttribute('href', '/notes');

    // should display sign out button for authenticated users
    await expect(page.getByTestId('nav-sign-out')).toBeVisible();
    const signOutLink = await page.locator('[data-testid="nav-sign-out"]');
    await expect(signOutLink).toHaveAttribute('href', '/sign-out');
  });

  test('should redirect to the home page when clicking on the logo', async ({
    page
  }) => {
    //Go to page that isn't the homepage
    await page.goto('/learn');
    await page.waitForURL('/learn');
    await page.waitForLoadState('domcontentloaded');
    // assert the logo button contains a link with the correct url, rather than navigate to the link
    const linkElement = await page.locator(
      '[data-testid="app-header-logo-button"]'
    );
    // assert that the element has the exact href attribute
    await expect(linkElement).toHaveAttribute('href', '/');
  });

  // Test for performing a search
  test.skip('should initiate a search when entering text and pressing enter or clicking the search icon', async ({
    page
  }) => {
    // Test the search functionality by entering text and pressing enter or clicking the search icon, then verify that it initiates a search
  });

  test.skip('should display relevant search results in a timely manner', async ({
    page
  }) => {
    // Ensure that the search results are relevant to the query and displayed in a timely manner
  });

  test.skip('should ensure AI features work as expected', async ({ page }) => {
    // Test the responsiveness and functionality of the AI features to ensure they work as expected
  });

  // Test for viewing GrowthCoin balance
  test.skip('should display GrowthCoin icon', async ({ page }) => {
    // Ensure the GrowthCoin icon is present and accessible
  });

  test.skip('should display current GrowthCoin balance prominently', async ({
    page
  }) => {
    // Check that the current GrowthCoin balance is displayed prominently
  });

  test.skip('should navigate to a detailed GrowthCoin section from the icon', async ({
    page
  }) => {
    // Verify that users can navigate to a detailed GrowthCoin section on the Striver’s profile from this icon
  });

  // Test for accessing referral links
  test.skip('should display referral link', async ({ page }) => {
    // Confirm that the referral link
  });

  test.skip('should access the referral link and sign-up page when clicking the referral link area', async ({
    page
  }) => {
    // Click on the referral link area to verify access to sign up and access to the unique referral link
  });

  test.skip('should ensure the referral process is clearly explained and the link is easy to copy', async ({
    page
  }) => {
    // Test the referral process to ensure it is clearly explained and the link is easy to copy
  });

  // Test for changing language
  // TODO: remove flakiness
  test.skip('should display language selector', async ({ page }) => {
    // Check that the language options present and accessible
    /*
      Languages:
      English (US)
      English (UK)
      Español (España)
      Français (France)
      Français (Canada)
      Português (Portugal)
      Português (Brasil)
    */
    await expect(page.getByLabel('English (US)')).toBeVisible();
    await page.getByLabel('English (US)').click();
    await page.getByRole('option', { name: 'English (UK)' }).click();
    await expect(page.getByLabel('English (UK)')).toBeVisible();
    await page.getByLabel('English (UK)').click();
    await page.getByRole('option', { name: 'Français (Canada)' }).click();
    await expect(page.getByLabel('Français (Canada)')).toBeVisible();
    await page.getByLabel('Français (Canada)').click();
    await page.getByRole('option', { name: 'Português (Portugal)' }).click();
    await expect(page.getByLabel('Português (Portugal)')).toBeVisible();
    await page.getByLabel('Português (Portugal)').click();
    await page.getByRole('option', { name: 'Português (Brasil)' }).click();
    await expect(page.getByLabel('Português (Brasil)')).toBeVisible();
  });

  // Test for upgrading subscription
  test.skip('should display "Upgrade" button for users without a top-tier subscription', async ({
    page
  }) => {
    // Verify that the "Upgrade" button is visible only to Strivers without a top-tier subscription, and located correctly
  });

  test.skip('should navigate to the subscription tier page when clicking the "Upgrade" button', async ({
    page
  }) => {
    // Click on the "Upgrade" button and ensure it navigates to the subscription tier page where different plans are outlined clearly
  });

  // TODO: Remove flakiness by reducing the calls to navigation
  test.skip('should navigate to the sign-in page when clicking the Sign-in button', async ({
    page
  }) => {
    // Click on the Sign-in button and verify that it navigates to the sign-in page

    // Signout first to ensure the Sign-in button is visible
    await page.getByTestId('nav-sign-out').click();
    // Redirects to sign-in
    await page.waitForURL('/sign-in');
    // Go back to landing
    await page.goto('/');
    await page.waitForURL('/');
    await page.waitForLoadState('domcontentloaded');
    await expect(page.getByTestId('nav-sign-in')).toBeVisible();
    // Assert that the link leads to the correct url
    const linkElement = await page.locator('[data-testid="nav-sign-in"]');
    await expect(linkElement).toHaveAttribute('href', '/sign-in');
  });

  // Test for managing profile and settings
  test.skip('should display Profile icon', async ({ page }) => {
    // Ensure the Profile icon
  });

  test.skip('should reveal a dropdown with options for Profile Settings and Logout when clicking on the Profile icon', async ({
    page
  }) => {
    // Test clicking on the Profile icon to reveal a dropdown with options for Profile Settings and Logout
  });

  test.skip('should navigate to Profile Settings or perform logout action efficiently', async ({
    page
  }) => {
    // Verify that selecting these options navigates to the respective pages or performs the logout action efficiently
  });
});
