import { config } from 'dotenv';
config({ path: ['.env', '.env.local', '.env.test'] });

import { test as baseTest } from '@playwright/test';
import { getGlobalAccountTracker } from './setup/global-account-tracker';
import {
  deleteUser,
  generateRandomUserAccount,
  UserAccount
} from './utils/auth';

export * from '@playwright/test';

/**
 * Extended Playwright test object that includes a `userAccount` fixture.
 *
 * The `userAccount` fixture generates a random user account for each worker, adds it to the global
 * account tracker for cleanup, and deletes the account after the test.
 */
export const test = baseTest.extend<{ userAccount: UserAccount }>({
  /**
   * Fixture that provides a unique `UserAccount` for each test worker.
   *
   * - Generates a random user account using `generateRandomUserAccount`.
   * - Adds the generated account to the global account tracker for future cleanup.
   * - Makes the account available to the test via the `userAccount` fixture.
   * - Deletes the user account after the test completes.
   *
   * @param use - A callback to use the created `UserAccount` in tests.
   */
  userAccount: async ({}, use) => {
    // Generate a unique new account for each worker
    const account: UserAccount = generateRandomUserAccount();

    // Add the account to the global tracker
    const tracker = getGlobalAccountTracker(test.info().project.outputDir);
    tracker.addAccount(account);

    // Use the account for tests
    await use(account);

    // Perform local cleanup by deleting the user account
    await deleteUser(account.email);
  }
});
