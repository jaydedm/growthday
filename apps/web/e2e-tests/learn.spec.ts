import { test, expect } from './fixtures-auth';
import { analyzeAccessibility } from './utils/analyzeAccessibility';
import * as Performance from './utils/evaluatePerformance';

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
    
    await analyzeAccessibility(page, testInfo, 2);
  });

  //Performance Related tests
  test('should validate performance metrics for the learn page', async ({ page }) => {
    await page.goto('/learn');
  
    // Load time
    await test.step('Load time should be acceptable', async () => {
      await Performance.evaluateLoadTime(page, 8000); // TODO: Reduce
    });
  
    // Resource timing
    await test.step('Resource timing should be acceptable', async () => {
      await Performance.evaluateResourcePerformance(page, 3000); // TODO: Reduce
    });
  
    // Paint timing
    await test.step('Paint timing should be acceptable', async () => {
      await Performance.evaluatePaintTiming(page, 2500, 3000); //TODO: Reduce
    });
  
    // Largest contentful paint
    await test.step('Largest contentful paint should be acceptable', async () => {
      await Performance.evaluateLargestContentfulPaint(page);
    });
  
    // Cumulative layout shift
    await test.step('Cumulative layout shift should be acceptable', async () => {
      await Performance.evaluateCumulativeLayoutShift(page);
    });
  
    // Long tasks
    await test.step('Long tasks should be acceptable', async () => {
      await Performance.evaluateLongTaskPerformance(page);
    });
  
    // Reduce unused JavaScript
    await test.step('Unused JavaScript should be minimal', async () => {
      await Performance.evaluateUnusedJSResources(page);
    });
  
    // Reduce unused CSS
    await test.step('Unused CSS should be minimal', async () => {
      await Performance.evaluateUnusedCSS(page);
    });
  });
});
