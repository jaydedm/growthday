import { test, expect } from './fixtures-auth';

test.describe('Side Bar Navigation', () => {
  // Define the navigation items and their expected URLs
  // Would we rather use a page object model?
  const navItems = [
    { id: '#nav-home', name: 'Home', url: '/' },
    { id: '#nav-journal', name: 'Journal', url: '/journal' },
    { id: '#nav-life-scores', name: 'Life Scores', url: '/life-scores' },
    { id: '#nav-checklists', name: 'Checklists', url: '/checklists' },
    { id: '#nav-challenges', name: 'Challenges', url: '/challenges' },
    { id: '#nav-learn', name: 'Learn', url: '/learn' },
    { id: '#nav-community', name: 'Community', url: '/community' },
    { id: '#nav-feedback', name: 'Feedback', url: '/feedback' },
    { id: '#nav-settings', name: 'Settings', url: '/settings' },
    { id: '#nav-notifications', name: 'Notifications', url: '/notifications' }
  ];

  // TODO: Remove flakiness by reducing surrounding calls to navigation
  test.skip(`should display left navigation links with correct href attributes`, async ({
    page
  }) => {
    // go to landing page
    await page.goto('/');
    await page.waitForURL('/');
    await page.waitForLoadState('domcontentloaded');
    // for each navigation link
    for (const navItem of navItems) {
      const link = await page.locator(navItem.id);
      await expect(link).toBeVisible();
      await expect(link).toContainText(navItem.name);
      await expect(link).toHaveAttribute('href', navItem.url);
    }
  });

  // Test for responsive side navigation
  test.skip('should retain icons but hide labels as the browser window narrows', async ({
    page
  }) => {
    // Validate that the side navigation bar retains icons but hides labels as the browser window narrows
  });

  test.skip('should switch to a hamburger icon in narrow views and display the full navigation when clicked', async ({
    page
  }) => {
    // Ensure that the side navigation bar switches to a hamburger icon in narrow views, and that this icon displays the full navigation when clicked
  });

  // Test for accessibility and usability
  test.skip('should have alternative text descriptions for all icons and navigation items', async ({
    page
  }) => {
    // Test that all icons and navigation items have alternative text descriptions and are accessible via a screen reader
  });

  test.skip('should comply with WCAG standards including color contrast, font size, and button sizes', async ({
    page
  }) => {
    // Verify that the side navigation bar complies with WCAG standards, including color contrast, font size, and button sizes, to accommodate users with visual and motor impairments
  });
});
