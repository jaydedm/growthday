import fs from 'fs';
import path from 'path';
import { deleteUser, UserAccount } from '../utils/auth';

/**
 * Class responsible for tracking and managing user accounts globally across tests.
 * It provides methods to add accounts, persist them to a file, and clean them up.
 */
export class GlobalAccountTracker {
  private accounts: UserAccount[] = [];
  private accountFile: string;

  /**
   * Initializes a new instance of `GlobalAccountTracker`.
   *
   * @param outputDir - The directory where the account tracking file will be stored.
   */
  constructor(outputDir: string) {
    this.accountFile = path.join(outputDir, '.test-accounts.json');
    this.loadAccounts();
  }

  /**
   * Adds a new account to the tracker and persists the updated list to the file.
   *
   * @param account - The `UserAccount` to be added.
   */
  addAccount(account: UserAccount) {
    this.accounts.push(account);
    this.saveAccounts();
  }

  /**
   * Loads accounts from the account tracking file if it exists.
   * This method is called internally during initialization.
   */
  private loadAccounts() {
    if (fs.existsSync(this.accountFile)) {
      const data = fs.readFileSync(this.accountFile, 'utf-8');
      this.accounts = JSON.parse(data);
    }
  }

  /**
   * Saves the current list of accounts to the account tracking file.
   * This method is called internally whenever the account list is modified.
   */
  private saveAccounts() {
    fs.writeFileSync(this.accountFile, JSON.stringify(this.accounts, null, 2));
  }

  /**
   * Asynchronously deletes all tracked accounts by calling the `deleteUser` function for each account.
   * After deletion, it clears the internal account list and persists the empty list to the file.
   *
   * @param batchSize - Number of accounts to delete concurrently in each batch.
   * @returns A promise that resolves when all accounts have been cleaned up.
   */
  async cleanupAccounts(batchSize: number = 25) {
    for (let i = 0; i < this.accounts.length; i += batchSize) {
      const batch = this.accounts.slice(i, i + batchSize);

      await Promise.all(
        batch.map(async (account) => {
          try {
            await deleteUser(account.email);
            console.log(`Deleted user: ${account.email}`);
          } catch (error) {
            console.error(`Failed to delete user ${account.email}:`, error);
          }
        })
      );
    }

    this.accounts = [];
    this.saveAccounts();
  }
}

let globalAccountTracker: GlobalAccountTracker | null = null;

/**
 * Retrieves the global instance of `GlobalAccountTracker`. If it has not been initialized,
 * it creates a new instance with the provided `outputDir`.
 *
 * @param outputDir - The directory where the account tracking file will be stored.
 *                    Must be provided during the first call.
 * @returns The global `GlobalAccountTracker` instance.
 * @throws Will throw an error if `outputDir` is not provided when initializing the tracker for the first time.
 */
export function getGlobalAccountTracker(
  outputDir?: string
): GlobalAccountTracker {
  if (!globalAccountTracker) {
    if (!outputDir) {
      throw new Error('Output directory must be provided for initialization');
    }
    globalAccountTracker = new GlobalAccountTracker(outputDir);
  }
  return globalAccountTracker;
}

/**
 * Resets the global `GlobalAccountTracker` instance, allowing it to be reinitialized.
 * This can be useful in test teardown processes.
 */
export function resetGlobalAccountTracker() {
  globalAccountTracker = null;
}
