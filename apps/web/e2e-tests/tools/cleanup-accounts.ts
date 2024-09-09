import fs from 'fs';
import path from 'path';
import { getGlobalAccountTracker } from '../setup/global-account-tracker';

/**
 * Cleans up orphaned test accounts tracked by the `GlobalAccountTracker`.
 *
 * This function retrieves the global account tracker using a specified output directory,
 * then proceeds to delete all tracked accounts that were created during tests. The output
 * directory can be set via the `PLAYWRIGHT_OUTPUT_DIR` environment variable, or it defaults
 * to a `test-results` folder in the current directory.
 *
 * @returns A promise that resolves once the cleanup is complete.
 */
async function cleanupOrphanedAccounts() {
  const outputDir = path.join(__dirname, '..', '..', 'test-results');
  if (fs.existsSync(outputDir)) {
    const tracker = getGlobalAccountTracker(outputDir);

    console.log('Starting cleanup of orphaned test accounts...');
    await tracker.cleanupAccounts();
    console.log('Cleanup completed.');
  }
}

cleanupOrphanedAccounts().catch(console.error);
