import { test, expect } from './fixtures-auth';
import { analyzeAccessibility } from './utils/analyzeAccessibility';
import * as Performance from './utils/evaluatePerformance';

// Define the struct for the test parameters
interface PageTestParams {
  description: string;
  url: string;
  accessibilityViolations?: number;
  loadTime?: number;
  resourceTime?: number;
  goalFirstPaintTiming?: number;
  goalFirstContentfulPaintTiming?: number;
  goalLCP?: number;
  goalCLS?: number;
  goalLongTask?: number;
  goalUnusedJS?: number;
  goalUnusedCSS?: number;
  signOut?: boolean;
}

// Default values for the performance metrics if needed
const defaultParams: Partial<PageTestParams> = {
  accessibilityViolations: 0,
  loadTime: 1000,
  resourceTime: 1000,
  goalFirstPaintTiming: 1000,
  goalFirstContentfulPaintTiming: 1500,
  goalLCP: 2500,
  goalCLS: 0.1,
  goalLongTask: 50,
  goalUnusedJS: 20,
  goalUnusedCSS: 15,
  signOut: false,
};

// Common function to run accessibility tests
function runAccessibilityTest(params: PageTestParams) {
  const { description, url, accessibilityViolations, signOut } = { ...defaultParams, ...params };

  test.describe(`${description} Accessibility`, () => {
    test(`should comply with WCAG 2.1 AA standards`, async ({ page}, testInfo ) => {
      if (signOut) {
        await test.step('Sign out if already signed in', async () => {
          await page.goto('/');
          await page.click('[data-testid="nav-sign-out"]');
          await page.waitForURL('/sign-in');
        });
      }

      await page.goto(url);
      await page.waitForURL(url);
      await analyzeAccessibility(page, testInfo, accessibilityViolations);
    });
  });
}

// Common function to run performance tests
function runPerformanceTest(params: PageTestParams) {
  const {
    description,
    url,
    loadTime,
    resourceTime,
    goalFirstPaintTiming,
    goalFirstContentfulPaintTiming,
    goalLCP,
    goalCLS,
    goalLongTask,
    goalUnusedJS,
    goalUnusedCSS,
    signOut,
  } = { ...defaultParams, ...params };

  test.describe(`${description} Performance`, () => {
    test(`should validate performance metrics for the ${description} page`, async ({ page }) => {
      if (signOut) {
        await test.step('Sign out if already signed in', async () => {
          await page.goto('/');
          await page.click('[data-testid="nav-sign-out"]');
          await page.waitForURL('/sign-in');
        });
      }

      await page.goto(url);

      await test.step('Load time should be acceptable', async () => {
        await Performance.evaluateLoadTime(page, loadTime);
      });

      await test.step('Resource timing should be acceptable', async () => {
        await Performance.evaluateResourcePerformance(page, resourceTime);
      });

      await test.step('Paint timing should be acceptable', async () => {
        await Performance.evaluatePaintTiming(page, goalFirstPaintTiming, goalFirstContentfulPaintTiming);
      });

      await test.step('Largest contentful paint should be acceptable', async () => {
        await Performance.evaluateLargestContentfulPaint(page, goalLCP);
      });

      await test.step('Cumulative layout shift should be acceptable', async () => {
        await Performance.evaluateCumulativeLayoutShift(page, goalCLS);
      });

      await test.step('Long tasks should be acceptable', async () => {
        await Performance.evaluateLongTaskPerformance(page, goalLongTask);
      });

      await test.step('Unused JavaScript should be minimal', async () => {
        await Performance.evaluateUnusedJSResources(page, goalUnusedJS);
      });

      await test.step('Unused CSS should be minimal', async () => {
        await Performance.evaluateUnusedCSS(page, goalUnusedCSS);
      });
    });
  });
}

// Define the test parameters for each page
const pages: PageTestParams[] = [
  {
    description: 'App Feedback',
    url: '/app-feedback',
    accessibilityViolations: 2,
  },
  {
    description: 'User Settings',
    url: '/user-settings',
    accessibilityViolations: 2,
  },
  {
    description: 'Notes',
    url: '/notes',
    accessibilityViolations: 2,
  },
  {
    description: 'Learn',
    url: '/learn',
    accessibilityViolations: 2,
    loadTime: 1500,
  },
  {
    description: 'Dashboard',
    url: '/dashboard',
    accessibilityViolations: 2,
  },
  {
    description: 'Challenge',
    url: '/challenge',
    accessibilityViolations: 2,
  },
  {
    description: 'User Profile',
    url: '/user-profile',
    accessibilityViolations: 2,
  },
  {
    description: 'Life Score',
    url: '/life-score',
    accessibilityViolations: 3,
  },
  {
    description: 'Journal',
    url: '/journal',
    accessibilityViolations: 3,
    loadTime: 1500,
  },
  {
    description: 'Checklists',
    url: '/checklists',
    accessibilityViolations: 2,
    loadTime: 1500,
  },
  {
    description: 'Sign In',
    url: '/sign-in',
    signOut: true,
    accessibilityViolations: 2,
  }
];

// Run the tests for each page
pages.forEach(page => {
  runAccessibilityTest(page);
  runPerformanceTest(page);
});
