import { defineConfig, devices } from '@playwright/test';
import 'dotenv/config';

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  timeout: 60000,
  expect: {
    timeout: 30000
  },
  testDir: './e2e-tests',
  /* Run parallel tests across 4 workers by default */
  workers: 4,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 1,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: [
    ['html', { outputFolder: 'reports/playwright-report', open: 'never' }],
    ['json', { outputFolder: 'reports/playwright-report' }],
    ['list']
  ],
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('/')`. */
    baseURL:
      process.env.NODE_ENV === 'test'
        ? 'https://main.d1okir3iopxxtu.amplifyapp.com/'
        : process.env.APP_URL || 'http://127.0.0.1:3000',
    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
    /* Set locale for browser */
    locale: 'en',
    /* Set browser headers for i18n */
    extraHTTPHeaders: {
      'Accept-Language': 'en-US,en;q=0.9'
    }
  },

  /* Configure projects for major browsers */
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      testMatch: '*/*.spec.ts',
      testIgnore: ['*/*.mobile.spec.ts', '*/*.performance.spec.ts'],
      fullyParallel: true
    },
    {
      name: 'mobile chromium',
      use: { ...devices['Pixel 5'] },
      testMatch: '**/*.mobile.spec.ts',
      fullyParallel: true
    },
    {
      name: 'performance',
      use: { ...devices['Desktop Chrome'] },
      testMatch: '*/*.performance.spec.ts',
      fullyParallel: false
    },
    // Only run against dev
    ...(process.env.NODE_ENV === 'test'
      ? [
          {
            name: 'firefox',
            use: { ...devices['Desktop Firefox'] },
            testMatch: '*/*.spec.ts',
            testIgnore: '*/*.mobile.spec.ts',
            fullyParallel: true
          },
          {
            name: 'safari',
            use: { ...devices['Desktop Safari'] },
            testMatch: '*/*.spec.ts',
            testIgnore: '*/*.mobile.spec.ts',
            fullyParallel: true
          },
          {
            name: 'mobile-safari',
            use: { ...devices['iPhone 12'] },
            testMatch: '*/*.mobile.spec.ts',
            fullyParallel: true
          }
        ]
      : [])
  ],

  /* Run your local dev server before starting the tests */
  webServer: {
    command: 'npm run start',
    url: process.env.APP_URL || 'http://127.0.0.1:3000',
    reuseExistingServer: !process.env.CI
  }
});
