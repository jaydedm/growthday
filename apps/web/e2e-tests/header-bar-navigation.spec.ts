import { i18nConfig, localeNameMap } from '@/i18n/config';
import upperFirst from 'lodash/upperFirst';
import { expect, test } from './fixtures-auth';
import { clickBackdrop } from './utils/clickBackdrop';
import { openUserMenu } from './utils/userMenu';

test.describe('Header Bar Navigation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForURL('/');
    await page.waitForLoadState('domcontentloaded');
  });

  // Test for presence of correct elements on the app header
  test('should display expected app header elements', async ({ page }) => {
    // should display GrowthDay logo on the far left of the top navigation bar and functional link
    const logo = page.getByTestId('nav-logo');
    await expect(logo).toBeVisible();
    await expect(logo).toHaveAttribute('href', '/');

    // should display the AI button and functional link
    const brendonAI = page.getByTestId('nav-brendon-ai');
    await expect(brendonAI).toBeVisible();
    await expect(brendonAI).toHaveAttribute('href', '/ai/brendon');

    // should display the referral button and functional link
    const referral = page.getByTestId('nav-earn');
    await expect(referral).toBeVisible();
    await expect(referral).toHaveAttribute('href', '/settings/referral');

    // should display the notifications button and functional link
    const notifications = page.getByTestId('nav-notifications');
    await expect(notifications).toBeVisible();
    await expect(notifications).toHaveAttribute('href', '/notifications');

    // should display the user menu
    const userMenu = page.getByTestId('nav-user-profile-menu');
    await expect(userMenu).toBeVisible();

    await userMenu.click();
    // wait for open animation to complete
    await page.waitForTimeout(300);

    // should display the profile button and functional link
    const profile = page.getByTestId('nav-user-profile-menu-profile');
    await expect(profile).toBeVisible();
    await expect(profile).toHaveAttribute('href', '/profile');

    // should display the settings button and functional link
    const settings = page.getByTestId('nav-user-profile-menu-settings');
    await expect(settings).toBeVisible();
    await expect(settings).toHaveAttribute('href', '/settings');

    // should display the sign out button and functional link
    const signOut = page.getByTestId('nav-user-profile-menu-sign-out');
    await expect(signOut).toBeVisible();
    await expect(signOut).toHaveAttribute('href', '/sign-out');

    // should display the language dropdown
    const language = page.getByTestId('nav-user-profile-menu-language');
    await expect(language).toBeVisible();

    // should display the appearance dropdown
    const appearance = page.getByTestId('nav-user-profile-menu-appearance');
    await expect(appearance).toBeVisible();
  });

  test('should redirect to the home page when clicking on the logo', async ({
    page
  }) => {
    //Go to page that isn't the homepage
    await page.goto('/learn');
    await page.waitForURL('/learn');
    await page.waitForLoadState('domcontentloaded');
    // assert the logo button contains a link with the correct url, rather than navigate to the link
    const linkElement = page.getByTestId('nav-logo');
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
  test('should display language selector', async ({ page }) => {
    for (let i = 0; i < i18nConfig.locales.length; i++) {
      const locale = i18nConfig.locales[i];
      const localeName = localeNameMap[locale];

      await openUserMenu(page);

      let languageMenu = page.getByTestId('nav-user-profile-menu-language');
      await languageMenu.click();

      // wait for open animation to complete
      await page.waitForTimeout(300);

      const languageItem = page.getByTestId(`language-select-${locale}`);
      await expect(languageItem).toBeVisible();
      await languageItem.click();

      // wait for language change to happen
      await page.waitForTimeout(5000);

      await openUserMenu(page);

      languageMenu = page.getByTestId('nav-user-profile-menu-language');
      await expect(languageMenu).toContainText(localeName);

      await clickBackdrop(page);
    }
  });

  // Test for changing appearance
  test('should display appearance selector', async ({ page }) => {
    const appearances = ['light', 'dark'];

    for (let i = 0; i < appearances.length; i++) {
      const appearance = appearances[i];

      await openUserMenu(page);

      let appearanceMenu = page.getByTestId('nav-user-profile-menu-appearance');
      await appearanceMenu.click();

      // wait for open animation to complete
      await page.waitForTimeout(300);

      const appearanceItem = page.getByTestId(
        `color-mode-toggle-${appearance}`
      );
      await expect(appearanceItem).toBeVisible();
      await appearanceItem.click();

      await page.waitForTimeout(300);

      await expect(appearanceMenu).toHaveText(
        `Appearance: ${upperFirst(appearance)}`
      );

      await clickBackdrop(page);
    }
  });

  // Test for upgrading subscription
  test.skip('should display "Upgrade" button for users without a top-tier subscription', async ({
    page
  }) => {
    // Verify that the "Upgrade" button is visible only to Strivers without a top-tier subscription, and located correctly

    // should display the referral button and functional link
    const upgrade = page.getByTestId('nav-upgrade');
    await expect(upgrade).toBeVisible();
    await expect(upgrade).toHaveAttribute(
      'href',
      '/settings/membership-and-billing'
    );
  });

  test.skip('should navigate to the subscription tier page when clicking the "Upgrade" button', async ({
    page
  }) => {
    // Click on the "Upgrade" button and ensure it navigates to the subscription tier page where different plans are outlined clearly

    // should display the referral button and functional link
    const upgrade = page.getByTestId('nav-upgrade');
    await expect(upgrade).toBeVisible();
    await expect(upgrade).toHaveAttribute(
      'href',
      '/settings/membership-and-billing'
    );

    await upgrade.click();

    // wait for navigation to happen
    await page.waitForURL('/settings/membership-and-billing');
  });

  test('should navigate to the sign-in page when clicking the Sign-in button', async ({
    page
  }) => {
    // Click on the Sign-in button and verify that it navigates to the sign-in page

    await openUserMenu(page);

    // Signout first to ensure the Sign-in button is visible
    await page.getByTestId('nav-user-profile-menu-sign-out').click();
    // Redirects to sign-in
    await page.waitForURL('/sign-in');
    // Go back to landing
    await page.goto('/');
    await page.waitForURL('/');
    await page.waitForLoadState('domcontentloaded');

    await openUserMenu(page);

    const signIn = page.getByTestId('nav-user-profile-menu-sign-in');
    await expect(signIn).toBeVisible();
    // Assert that the link leads to the correct url
    await expect(signIn).toHaveAttribute('href', '/sign-in');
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
