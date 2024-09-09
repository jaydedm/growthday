import { config } from 'dotenv';
config({ path: ['.env', '.env.local', '.env.test'] });

import { test as baseTest } from '@playwright/test';
import { getGlobalAccountTracker } from './setup/global-account-tracker';
import { signUp, deleteUser, UserAccount } from './utils/auth';

export * from '@playwright/test';

/**
 * Extended Playwright test object that includes a `userAccount` fixture.
 *
 * This `userAccount` fixture automatically creates a new user account for each worker,
 * adds it to the global account tracker for cleanup, and deletes the account after the test.
 */
export const test = baseTest.extend<{ userAccount: UserAccount }>({
  /**
   * Fixture that provides a unique `UserAccount` for each test.
   *
   * - Creates a new user account using the `signUp` function.
   * - Adds the account to the global account tracker for later cleanup.
   * - Makes the account available to tests via the `userAccount` fixture.
   * - Deletes the user account after the test completes.
   *
   * @param use - A callback to use the created `UserAccount` in tests.
   */
  userAccount: async ({}, use) => {
    // Create a unique new account for each worker
    const account = await signUp();

    // Ensure the tracker is initialized with the correct output directory
    const tracker = getGlobalAccountTracker(test.info().project.outputDir);
    tracker.addAccount(account);

    // Use the account for tests
    await use(account);

    // We'll keep this local cleanup, but the global cleanup will serve as a backup
    await deleteUser(account.email);
  }
});
