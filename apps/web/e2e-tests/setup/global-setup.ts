import { resetGlobalAccountTracker } from './global-account-tracker';

/**
 * Global setup function for Playwright tests.
 *
 * This function resets the `GlobalAccountTracker` to ensure that each test run starts
 * with a clean state. The tracker is not initialized here; it will be initialized
 * lazily in the test fixtures as needed.
 */
async function globalSetup() {
  // Reset the tracker to ensure a clean state
  resetGlobalAccountTracker();
  // We don't initialize here, we'll do it lazily in the fixtures
}

export default globalSetup;
