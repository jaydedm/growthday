import { test, expect } from './fixtures-auth';
import { analyzeAccessibility } from './utils/analyzeAccessibility';
import * as Performance from './utils/evaluatePerformance';

test.describe('App Feedback', () => {

  // Test for Getting Support
  test.skip('should include all necessary fields (support topic, subject, message) in the support form', async ({ page }) => {
    // Verify that the support form includes all necessary fields: support topic, subject, and message
  });

  test.skip('should successfully submit the support form', async ({ page }) => {
    // Ensure that the support form can be submitted successfully
  });

  test.skip('should operate the direct email link to support correctly', async ({ page }) => {
    // Verify that the direct email link to support opens the user's default email client correctly
  });

  test.skip('should display a confirmation message after support form submission', async ({ page }) => {
    // Check that a confirmation message appears after the support form is submitted
  });

  test.skip('should correctly award GrowthCoins after support form submission', async ({ page }) => {
    // Ensure that GrowthCoins are correctly awarded after the support form submission
  });

  // Test for Reporting a Product Issue
  test.skip('should include all necessary fields (issue location dropdown, title, message) in the issue reporting form', async ({ page }) => {
    // Verify that the issue reporting form includes all necessary fields: issue location dropdown, title, and message
  });

  test.skip('should allow attaching screenshots or using the drawing tool effectively in the issue reporting form', async ({ page }) => {
    // Ensure that users can attach screenshots or use the drawing tool effectively in the issue reporting form
  });

  test.skip('should display a confirmation message after issue submission', async ({ page }) => {
    // Verify that a confirmation message appears after issue submission
  });

  test.skip('should correctly award GrowthCoins after issue submission', async ({ page }) => {
    // Ensure that GrowthCoins are correctly awarded after issue submission
  });

  // Test for Submitting General Feedback
  test.skip('should include all necessary fields (feedback type, title, message) in the general feedback form', async ({ page }) => {
    // Verify that the general feedback form includes all necessary fields: feedback type, title, and message
  });

  test.skip('should allow attaching files or images and using the drawing tool effectively in the general feedback form', async ({ page }) => {
    // Ensure that users can attach files or images and use the drawing tool effectively in the general feedback form
  });

  test.skip('should display a confirmation message after general feedback submission', async ({ page }) => {
    // Verify that a confirmation message appears after general feedback submission
  });

  test.skip('should correctly award GrowthCoins after general feedback submission', async ({ page }) => {
    // Ensure that GrowthCoins are correctly awarded after general feedback submission
  });

  // Test for accessibility: WCAG 2.1 AA standards compliance
  test('should meet WCAG 2.1 A and AA standards', async ({ page }, testInfo) => {
    await page.goto('/feedback');
    await page.waitForURL('/feedback');
    
    await analyzeAccessibility(page, testInfo, 2); // GOAL: 0 violations
  });

    //Performance Related tests
    test('should validate performance metrics for the feedback page', async ({ page }) => {
      await page.goto('/feedback');
    
      // Load time
      await test.step('Load time should be acceptable', async () => {
        await Performance.evaluateLoadTime(page, 8000); //TODO: Reduce
      });
    
      // Resource timing
      await test.step('Resource timing should be acceptable', async () => {
        await Performance.evaluateResourcePerformance(page, 1250); // TODO: Reduce
      });
    
      // Paint timing
      await test.step('Paint timing should be acceptable', async () => {
        await Performance.evaluatePaintTiming(page, 3500); //TODO: Reduce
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
