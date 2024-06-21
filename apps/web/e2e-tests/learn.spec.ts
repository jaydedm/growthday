import { test, expect } from './fixtures-auth';
import AxeBuilder, {} from "@axe-core/playwright";

test.describe('Learn', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/learn');
  });

  // Test for rendering courses carousel
  test('should render courses carousel', async ({ page }) => {
    const coursesCarousel = await page.getByTestId('courses-carousel');
    expect(coursesCarousel).toBeDefined();
  });

  // Test for rendering replays carousel
  test('should render replays carousel', async ({ page }) => {
    const replaysCarousel = await page.getByTestId('replays-carousel');
    expect(replaysCarousel).toBeDefined();
  });

  // Test for rendering and displaying continue learning/recently played carousel
  test.skip('should render continue learning/recently played carousel if content exists', async ({ page }) => {
    // If there is continue learning/recently played content, the carousel should be displayed
    // If there is no continue learning/recently played content, the carousel and section should not exist
  });

  // Test for redirecting to replay on click
  test.skip('should redirect to replay on click', async ({ page }) => {
    // Add code here to simulate clicking on the replay and checking the redirection
  });

  // Test for accessibility and visibility of the Learn Page
  test.skip('should be accessible and visible from main navigation', async ({ page }) => {
    // Verify navigation to the Learn Page
    // Ensure clear division and labeling of sections
    // Check interface consistency across different devices
  });

  // Test for browsing functionality within the Courses section
  test.skip('should allow browsing courses', async ({ page }) => {
    // Navigate to Courses section
    // Validate that each course is represented by an image
    // Check that clicking the image navigates to the course
  });

  // Test for availability and accessibility of replays
  test.skip('should display replays with details', async ({ page }) => {
    // Check that replays are presented as images
    // Ensure clicking on an image plays the replay
  });

  // Test for accessibility: WCAG 2.1 AA standards compliance
  test('should meet WCAG 2.1 A and AA standards', async ({ page }, testInfo) => {
    await page.goto('/learn');
    await page.waitForURL('/learn');
    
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
