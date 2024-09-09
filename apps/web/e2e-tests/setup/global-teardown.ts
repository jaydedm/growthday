import { FullConfig } from '@playwright/test';
import { getGlobalAccountTracker } from './global-account-tracker';

/**
 * Global teardown function for Playwright tests.
 *
 * This function retrieves the global `GlobalAccountTracker` instance and triggers
 * the cleanup of all tracked user accounts. This ensures that any test accounts
 * created during the test run are properly deleted.
 *
 * @param config - The Playwright test configuration object.
 *                 The output directory of the first project is used to initialize the tracker.
 * @returns A promise that resolves once all tracked accounts have been cleaned up.
 */
async function globalTeardown(config: FullConfig) {
  const tracker = getGlobalAccountTracker(config.projects[0].outputDir);
  await tracker.cleanupAccounts();
}

export default globalTeardown;
