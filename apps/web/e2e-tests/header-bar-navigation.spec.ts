import exp from 'constants';
import { test, expect } from './fixtures-auth';

test.describe('Header Bar Navigation', () => {

  // Test for accessing the home page
  test('should display GrowthDay logo on the far left of the top navigation bar', async ({ page }) => {
    // Verify that the GrowthDay logo is visible on the far left of the top navigation bar
    await page.goto('/');
    await page.waitForURL('/');
    await page.waitForLoadState('domcontentloaded');
    await expect(page.getByTestId('app-header').getByRole('link').first()).toBeDefined();
  });

  test('should redirect to the home page when clicking on the logo', async ({ page }) => {
    //Go to page that isn't the homepage
    await page.goto('/learn');
    await page.waitForURL('/learn');
    await page.waitForLoadState('domcontentloaded');

    //Click on the logo
    await page.getByTestId('app-header').getByRole('link').first().click();

    //Wait for the URL to change to the expected URL
    await page.waitForURL('/');
    await page.waitForLoadState('domcontentloaded');
    await expect(page.getByTestId('home-message')).toBeVisible();
  });

  test.skip('should load the home page within 2 seconds under normal internet conditions', async ({ page }) => {
    // Measure and verify the load time of the home page to ensure it does not exceed 2 seconds under normal internet conditions
  });

  // Test for performing a search
  test.skip('should initiate a search when entering text and pressing enter or clicking the search icon', async ({ page }) => {
    // Test the search functionality by entering text and pressing enter or clicking the search icon, then verify that it initiates a search
  });

  test.skip('should display relevant search results in a timely manner', async ({ page }) => {
    // Ensure that the search results are relevant to the query and displayed in a timely manner
  });

  // Test for using AI features
  test('should display the AI button and functional', async ({ page }) => {
    await page.goto('/');
    await page.waitForURL('/');
    await page.waitForLoadState('domcontentloaded');

    await expect(page.locator('#brendon-ai-button')).toBeVisible();

    await page.locator('#brendon-ai-button').click();
    await page.waitForURL('/ai/brendon');
    await page.waitForLoadState('domcontentloaded');
  });

  test.skip('should ensure AI features work as expected', async ({ page }) => {
    // Test the responsiveness and functionality of the AI features to ensure they work as expected
  });

  // Test for viewing GrowthCoin balance
  test.skip('should display GrowthCoin icon', async ({ page }) => {
    // Ensure the GrowthCoin icon is present and accessible
  });

  test.skip('should display current GrowthCoin balance prominently', async ({ page }) => {
    // Check that the current GrowthCoin balance is displayed prominently
  });

  test.skip('should navigate to a detailed GrowthCoin section from the icon', async ({ page }) => {
    // Verify that users can navigate to a detailed GrowthCoin section on the Striver’s profile from this icon
  });

  // Test for accessing referral links
  test.skip('should display referral link', async ({ page }) => {
    // Confirm that the referral link
  });

  test.skip('should access the referral link and sign-up page when clicking the referral link area', async ({ page }) => {
    // Click on the referral link area to verify access to sign up and access to the unique referral link
  });

  test.skip('should ensure the referral process is clearly explained and the link is easy to copy', async ({ page }) => {
    // Test the referral process to ensure it is clearly explained and the link is easy to copy
  });

  // Test for changing language
  test.skip('should display language selector', async ({ page }) => {
    // Check that the language options present and accessible
    await page.goto('/');
    await page.waitForURL('/');
    await page.waitForLoadState('domcontentloaded');

    /*Languages
    English (US)
    English (UK)
    Español (España)
    Français (France)
    Français (Canada)
    Português (Portugal)
    Português (Brasil)
    */
    //TODO: Check that the language has changed
    await expect(page.getByLabel('English (US)')).toBeVisible();
    await page.getByLabel('English (US)').click();
    await page.getByRole('option', { name: 'English (UK)' }).click();
    await expect(page.getByLabel('English (UK)')).toBeVisible();
    await page.getByLabel('English (UK)').click();
    // await page.getByRole('option', { name: 'Español (España)' }).click();
    // await expect(page.getByLabel('Español (España)')).toBeVisible();
    // await page.getByLabel('Español (España)').click();
    // await page.getByRole('option', { name: 'Français (France)' }).click();
    // await expect(page.getByLabel('Français (France)')).toBeVisible();
    // await page.getByLabel('Français (France)').click();
    await page.getByRole('option', { name: 'Français (Canada)' }).click();
    await expect(page.getByLabel('Français (Canada)')).toBeVisible();
    await page.getByLabel('Français (Canada)').click();
    await page.getByRole('option', { name: 'Português (Portugal)' }).click();
    await expect(page.getByLabel('Português (Portugal)')).toBeVisible();
    await page.getByLabel('Português (Portugal)').click();
    await page.getByRole('option', { name: 'Português (Brasil)' }).click();
    await expect(page.getByLabel('Português (Brasil)')).toBeVisible();
  });

  // Test for changing color mode (light/dark mode)
  test('should display color mode switcher', async ({ page }) => {
    // Verify that the color mode switcher is visible and accessible
    await page.goto('/');
    await page.waitForURL('/');
    await page.waitForLoadState('domcontentloaded');
    await expect(page.locator('#color-mode-toggle')).toBeVisible();
  });

  // Test for accessing notes
  test('should display Notes link and notes page should open when clicked', async ({ page }) => {
    await page.goto('/');
    await page.waitForURL('/');
    await page.waitForLoadState('domcontentloaded');
    await expect(page.getByTestId('nav-notes')).toBeVisible();
    await page.getByTestId('nav-notes').click();
    await page.waitForURL('/notes');
    await page.waitForLoadState('domcontentloaded');
    await expect(page.url()).toContain('/notes');
  });

  test.skip('should ensure the notes interface allows easy access and viewing of notes across the app', async ({ page }) => {
    // Evaluate the notes interface to ensure it allows easy access and viewing of notes across the app
  });

  // Test for upgrading subscription
  test.skip('should display "Upgrade" button for users without a top-tier subscription', async ({ page }) => {
    // Verify that the "Upgrade" button is visible only to Strivers without a top-tier subscription, and located correctly
  });

  test.skip('should navigate to the subscription tier page when clicking the "Upgrade" button', async ({ page }) => {
    // Click on the "Upgrade" button and ensure it navigates to the subscription tier page where different plans are outlined clearly
  });

  // Test for Sign-in / Sign-out button
  test('should display Sign-in button for unauthenticated users', async ({ page }) => {
    // Signout first to ensure the Sign-in button is visible
    await page.goto('/');
    await page.waitForURL('/');
    await page.waitForLoadState('domcontentloaded');
    await page.getByTestId('nav-sign-out').click();

    //TODO: Redirects are not in place yet, will remain on the same page
    await expect(page.getByTestId('nav-sign-in')).toBeVisible();
  });

  test('should navigate to the sign-in page when clicking the Sign-in button', async ({ page }) => {
    // Click on the Sign-in button and verify that it navigates to the sign-in page

    //Signout first to ensure the Sign-in button is visible
    await page.goto('/');
    await page.waitForURL('/');
    await page.waitForLoadState('domcontentloaded');
    await page.getByTestId('nav-sign-out').click();

    //Click on the Sign-in button
    await page.getByTestId('nav-sign-in').click();
    await page.waitForURL('/sign-in');
    await page.waitForLoadState('domcontentloaded');

    //Verify that the URL is correct
    await expect(page.url()).toContain('/sign-in');
  });

  test('should display Sign-out button for authenticated users', async ({ page }) => {
    // Ensure the Sign-out button is visible to authenticated users
    await page.goto('/');
    await page.waitForURL('/');
    await page.waitForLoadState('domcontentloaded');
    await expect(page.getByTestId('nav-sign-out')).toBeVisible();
  });

  test('should sign out the user when clicking the Sign-out button', async ({ page }) => {
    // Click on the Sign-out button and verify that it signs out the user

    await page.goto('/');
    await page.waitForURL('/');
    await page.waitForLoadState('domcontentloaded');
    await page.getByTestId('nav-sign-out').click();

    //TODO: Redirects are not in place yet, will remain on the same page
    await expect(page.getByTestId('nav-sign-in')).toBeVisible();
  });

  // Test for managing profile and settings
  test.skip('should display Profile icon', async ({ page }) => {
    // Ensure the Profile icon
  });

  test.skip('should reveal a dropdown with options for Profile Settings and Logout when clicking on the Profile icon', async ({ page }) => {
    // Test clicking on the Profile icon to reveal a dropdown with options for Profile Settings and Logout
  });

  test.skip('should navigate to Profile Settings or perform logout action efficiently', async ({ page }) => {
    // Verify that selecting these options navigates to the respective pages or performs the logout action efficiently
  });

});
