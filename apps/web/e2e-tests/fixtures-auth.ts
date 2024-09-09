import { config } from 'dotenv';
config({ path: ['.env', '.env.local', '.env.test'] });

import { test as baseTest, expect } from '@playwright/test';
import path from 'path';
import { getGlobalAccountTracker } from './setup/global-account-tracker';
import { signUp, deleteUser } from './utils/auth';

export * from '@playwright/test';

/**
 * Utility function to pause execution for a specified duration.
 *
 * @param ms - The number of milliseconds to wait. Defaults to 500 milliseconds.
 * @returns A promise that resolves after the specified delay.
 */
export async function wait(ms: number = 500) {
  return await new Promise((r) => setTimeout(r, ms));
}

/**
 * Extended Playwright test object that includes worker-scoped fixtures for authentication.
 *
 * - `workerStorageState`: Authenticates once per worker and stores the session state.
 * - `storageState`: Uses the worker-scoped storage state for all tests in a worker.
 */
export const test = baseTest.extend<{}, { workerStorageState: string }>({
  /**
   * Fixture to provide a consistent storage state for all tests within a worker.
   *
   * @param workerStorageState - The storage state specific to the worker.
   * @param use - A callback to provide the storage state to the test environment.
   */
  storageState: ({ workerStorageState }, use) => use(workerStorageState),

  /**
   * Worker-scoped fixture that handles user authentication and storage state setup.
   *
   * - Authenticates a new user once per worker session.
   * - Saves the storage state for reuse across tests in the worker.
   * - Performs local cleanup by deleting the user account after the tests complete.
   * - The global cleanup process will act as a fallback if any cleanup fails.
   *
   * @param browser - The Playwright browser instance.
   * @param use - A callback to provide the storage state file path to the test environment.
   */
  workerStorageState: [
    async ({ browser }, use) => {
      // Use parallelIndex as a unique identifier for each worker.
      const id = test.info().parallelIndex;

      const fileName = path.resolve(
        test.info().project.outputDir,
        `.auth/${id}.json`
      );

      // Create a new page without a storage state for a clean authentication environment.
      const page = await browser.newPage({ storageState: undefined });

      // Create a unique new account for each worker.
      const account = await signUp();

      // Ensure the tracker is initialized with the correct output directory.
      const tracker = getGlobalAccountTracker(test.info().project.outputDir);
      tracker.addAccount(account);

      // Authenticate the user.
      const baseURL = process.env.APP_URL || 'http://127.0.0.1:3000';
      await page.goto(`${baseURL}/sign-in`);
      await page.waitForURL(`${baseURL}/sign-in`);
      await page.evaluate(() =>
        localStorage.setItem(
          'different-timezone-detect-dialog-visible',
          'false'
        )
      );
      await page.waitForLoadState('domcontentloaded');
      await page.getByPlaceholder('Email Address').fill(account.email);
      await page.getByPlaceholder('Password').fill(account.password);
      await page.getByTestId('sign-in-button').click();
      await page.waitForURL(`${baseURL}/`);
      await page.waitForLoadState('domcontentloaded');
      await expect(
        page.getByTestId('dashboard-morning-streak-title')
      ).toBeVisible();

      // Save the authenticated storage state.
      await page.context().storageState({ path: fileName });
      await page.close();

      // Run tests with the saved storage state.
      await use(fileName);

      // Perform local cleanup by deleting the user account.
      await deleteUser(account.email);
    },
    { scope: 'worker' }
  ]
});
