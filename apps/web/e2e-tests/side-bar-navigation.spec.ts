import exp from 'constants';
import { test, expect} from './fixtures-auth';
import { ex } from '@vidstack/react/types/vidstack-react.js';

test.describe('Side Bar Navigation', () => {

// Define the navigation items and their expected URLs
// Would we rather use a page object model?
const navItems = [
  { id: '#nav-home', name: 'Home', url: '/' },
  { id: '#nav-journal', name: 'Journal', url: '/journal' },
  { id: '#nav-life-scores', name: 'Life Scores', url: '/life-scores' },
  { id: '#nav-plan', name: 'Plan', url: '/plans' },
  { id: '#nav-challenges', name: 'Challenges', url: '/challenges' },
  { id: '#nav-learn', name: 'Learn', url: '/learn' },
  { id: '#nav-community', name: 'Community', url: '/community' },
  { id: '#nav-feedback', name: 'Feedback', url: '/feedback' },
  { id: '#nav-settings', name: 'Settings', url: '/settings' },
  { id: '#nav-notifications', name: 'Notifications', url: '/notifications' },
];

test.describe('Navigation visibility tests', () => {
  for (const item of navItems) {
    test(`should display and define ${item.name} in side navigation`, async ({ page }) => {
      // Navigate to the home page
      await page.goto('/');
      
      // Ensure the URL is correct
      await page.waitForURL('/');
      
      // Wait for the navigation to be visible
      await page.waitForSelector('[data-testid="left-nav"]');
      
      // Check the visibility and existence of the navigation item
      await expect(page.locator(item.id)).toBeVisible();
      await expect(page.getByRole('link', { name: item.name })).toBeDefined();
    });
  }
});

test.describe('Navigation URL tests', () => {
  for (const item of navItems) {
    test(`should navigate to ${item.url} when ${item.name} is clicked`, async ({ page }) => {
      // Navigate to the home page
      await page.goto('/');
      
      // Ensure the URL is correct
      await page.waitForURL('/');
      
      // Click on the navigation item
      await page.click(item.id);
      
      // Wait for the URL to change to the expected URL
      await page.waitForURL(item.url);
      
      // Assert that the URL contains the expected path
      await expect(page.url()).toContain(item.url);
    });
  }
});

  // Test for responsive side navigation
  test.skip('should retain icons but hide labels as the browser window narrows', async ({ page }) => {
    // Validate that the side navigation bar retains icons but hides labels as the browser window narrows
  });

  test.skip('should switch to a hamburger icon in narrow views and display the full navigation when clicked', async ({ page }) => {
    // Ensure that the side navigation bar switches to a hamburger icon in narrow views, and that this icon displays the full navigation when clicked
  });

  // Test for accessibility and usability
  test.skip('should have alternative text descriptions for all icons and navigation items', async ({ page }) => {
    // Test that all icons and navigation items have alternative text descriptions and are accessible via a screen reader
  });

  test.skip('should comply with WCAG standards including color contrast, font size, and button sizes', async ({ page }) => {
    // Verify that the side navigation bar complies with WCAG standards, including color contrast, font size, and button sizes, to accommodate users with visual and motor impairments
  });

});
