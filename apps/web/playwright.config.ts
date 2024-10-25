import { defineConfig, devices } from '@playwright/test';
import 'dotenv/config';
import path from 'path';
import { sync as whichSync } from 'which';

// Log the PATH for debugging purposes
//console.log('System PATH:', process.env.PATH);

// Function to find Chrome executable with fallback paths
function findChromeExecutable() {
  const possibleExecutables = [
    'google-chrome',
    'chrome',
    'chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/chrome',
    '/usr/bin/chromium',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  ];

  for (const executable of possibleExecutables) {
    const path = whichSync(executable, { nothrow: true });
    if (path) {
      return path;
    }
  }
  return null;
}

// Find the Chrome executable path
const chromePath = findChromeExecutable();

// Log the found Chrome path for debugging purposes
//console.log('Found Chrome executable:', chromePath);

// Throw an error if Chrome is not found in the PATH or fallback paths
if (!chromePath) {
  throw new Error('Chrome executable not found in PATH or fallback paths');
}

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  globalSetup: path.join(__dirname, 'e2e-tests', 'setup', 'global-setup.ts'),
  globalTeardown: path.join(
    __dirname,
    'e2e-tests',
    'setup',
    'global-teardown.ts'
  ),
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
    ['html', { outputFolder: 'reports/playwright-report', open: 'never' }]
  ],
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Disable trace */
    trace: 'off',
    /* Disable collection of video */
    video: 'off',
    /* Disable screenshots */
    screenshot: 'off',
    /* Base URL to use in actions like `await page.goto('/')`. */
    baseURL:
      process.env.NODE_ENV === 'test'
        ? 'https://main.d1okir3iopxxtu.amplifyapp.com/'
        : process.env.APP_URL ||
          process.env.NEXT_PUBLIC_APP_URL ||
          'http://127.0.0.1:3000',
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
      use: {
        ...devices['Desktop Chrome'],
        launchOptions: {
          executablePath: chromePath // Use the dynamically found Chrome path
        }
      },
      testMatch: '*/*.spec.ts',
      testIgnore: ['*/*.mobile.spec.ts', '*/*.performance.spec.ts'],
      fullyParallel: true
    },
    {
      name: 'mobile chromium',
      use: {
        ...devices['Pixel 5'],
        launchOptions: {
          executablePath: chromePath // Use the dynamically found Chrome path
        }
      },
      testMatch: '**/*.mobile.spec.ts',
      fullyParallel: true
    },
    {
      name: 'performance',
      use: {
        ...devices['Desktop Chrome'],
        launchOptions: {
          executablePath: chromePath // Use the dynamically found Chrome path
        }
      },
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
