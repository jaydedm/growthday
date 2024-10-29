import { expect, Page, test } from './fixtures-auth';
import { analyzeAccessibility } from './utils/analyzeAccessibility';
import * as Performance from './utils/evaluatePerformance';
import { openUserMenu } from './utils/userMenu';

// Define the struct for the test parameters
interface PageTestParams {
  description: string;
  url?: string;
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
  setupFunction?: (page: Page) => Promise<void>;
  runAdditionalTest?: boolean;
}

// Default values for the performance metrics if needed
const defaultParams: Partial<PageTestParams> = {
  accessibilityViolations: 0,
  loadTime: 1000,
  resourceTime: 1000,
  goalFirstPaintTiming: 2000,
  goalFirstContentfulPaintTiming: 1500,
  goalLCP: 2500,
  goalCLS: 0.1,
  goalLongTask: 50,
  goalUnusedJS: 20,
  goalUnusedCSS: 15,
  signOut: false,
  runAdditionalTest: false
};

// Common function to run accessibility tests
function runAccessibilityTest(params: PageTestParams) {
  const { description, url, accessibilityViolations, signOut, setupFunction } =
    { ...defaultParams, ...params };

  test.describe(`${description} Accessibility`, () => {
    test(`should comply with WCAG 2.1 AA standards`, async ({
      page
    }, testInfo) => {
      if (signOut) {
        await test.step('Sign out if already signed in', async () => {
          await page.goto('/');
          await openUserMenu(page);
          await page.click('[data-testid="nav-user-profile-menu-sign-out"]');
          await page.waitForURL('/sign-in');
        });
      }

      if (url) {
        await page.goto(url);
      }

      if (setupFunction) {
        await setupFunction(page);
      }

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
    setupFunction,
    runAdditionalTest
  } = { ...defaultParams, ...params };

  test.describe(`${description} Performance`, () => {
    test(`should validate performance metrics for the ${description} page`, async ({
      page
    }) => {
      if (signOut) {
        await test.step('Sign out if already signed in', async () => {
          await page.goto('/');
          await openUserMenu(page);
          await page.click('[data-testid="nav-user-profile-menu-sign-out"]');
          await page.waitForURL('/sign-in');
        });
      }

      if (url) {
        await page.goto(url);
      }

      if (setupFunction) {
        await setupFunction(page);
      }

      await test.step('Load time should be acceptable', async () => {
        await Performance.evaluateLoadTime(page, loadTime);
      });

      await test.step('Resource timing should be acceptable', async () => {
        await Performance.evaluateResourcePerformance(page, resourceTime);
      });

      await test.step('Paint timing should be acceptable', async () => {
        await Performance.evaluatePaintTiming(
          page,
          goalFirstPaintTiming,
          goalFirstContentfulPaintTiming
        );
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

      if (runAdditionalTest) {
        await runAdditionalPerformanceTest(page);
      }
    });
  });
}

// Define the additional performance test function
async function runAdditionalPerformanceTest(page: Page) {
  // Site speed test with slow 3G network
  // Skipping for now due to slow execution time, only want to run occassionally
  test.skip('Site speed on slow 3G should be acceptable', async () => {
    const downloadThroughput = (1100 * 1024) / 8; // 1.1 Mbps
    const uploadThroughput = (300 * 1024) / 8; // 300 Kbps
    const latency = 400; // 400ms
    const goalLoadTime = 50000; // Artificially high - Adjust the expected value based on goals
    await Performance.simulateSlowNetwork(
      page,
      downloadThroughput,
      uploadThroughput,
      latency,
      '/sign-in',
      goalLoadTime
    );
  });
}

// Define the setup function for the search page
async function performSearch(page: Page, query: string) {
  await page.goto('/');
  await page.waitForURL('/');
  await page.waitForLoadState('domcontentloaded');
  await expect(page.getByTestId('search').locator('div').first()).toBeVisible();
  await expect(page.getByPlaceholder('Search Topics or Teachers')).toBeEmpty();
  const searchBox = await page.getByPlaceholder('Search Topics or Teachers');
  await searchBox.click();
  await searchBox.fill(query);
  await searchBox.press('Enter');
  await expect(
    page.getByRole('heading', { name: 'Search Results' })
  ).toBeVisible();
}

// Define the test parameters for each page
const pages: PageTestParams[] = [
  {
    description: 'App Feedback',
    url: '/app-feedback',
    accessibilityViolations: 2
  },
  {
    description: 'User Settings',
    url: '/user-settings',
    accessibilityViolations: 2
  },
  {
    description: 'Notes',
    url: '/notes',
    accessibilityViolations: 2
  },
  {
    description: 'Learn',
    url: '/learn',
    accessibilityViolations: 2,
    loadTime: 1500
  },
  {
    description: 'Dashboard',
    url: '/dashboard',
    accessibilityViolations: 2
  },
  {
    description: 'Challenge',
    url: '/challenge',
    accessibilityViolations: 2
  },
  {
    description: 'User Profile',
    url: '/user-profile',
    accessibilityViolations: 2
  },
  {
    description: 'Life Scores',
    url: '/life-scores',
    accessibilityViolations: 3,
    loadTime: 1000
  },
  {
    description: 'Journal',
    url: '/journal',
    accessibilityViolations: 3,
    loadTime: 1500
  },
  {
    description: 'Checklists',
    url: '/checklists',
    accessibilityViolations: 2,
    loadTime: 1500
  },
  {
    description: 'Sign In',
    url: '/sign-in',
    signOut: true,
    accessibilityViolations: 2
  },
  {
    description: 'Sign Up',
    url: '/sign-up?forced=true',
    signOut: true,
    accessibilityViolations: 2
  },
  {
    description: 'Search',
    setupFunction: async (page: Page) =>
      await performSearch(page, 'High Performance Habits'),
    accessibilityViolations: 2,
    loadTime: 4000,
    resourceTime: 2000,
    goalFirstContentfulPaintTiming: 2000
  }
];

// Run the tests for each page
pages.forEach((page) => {
  runAccessibilityTest(page);
  runPerformanceTest(page);
});
