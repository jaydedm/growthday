import 'dotenv/config';
import { test as baseTest, expect } from '@playwright/test';
import path from 'path';
import { signUp, deleteUser } from './utils/auth';

export * from '@playwright/test';

export async function wait(ms: number = 500) {
  return await new Promise((r) => setTimeout(r, ms));
}

export const test = baseTest.extend<{}, { workerStorageState: string }>({
  // Use the same storage state for all tests in this worker.
  storageState: ({ workerStorageState }, use) => use(workerStorageState),

  // Authenticate once per worker with a worker-scoped fixture.
  workerStorageState: [
    async ({ browser }, use) => {
      // Use parallelIndex as a unique identifier for each worker.
      const id = test.info().parallelIndex;

      const fileName = path.resolve(
        test.info().project.outputDir,
        `.auth/${id}.json`
      );

      // Important: make sure we authenticate in a clean environment by unsetting storage state.
      const page = await browser.newPage({ storageState: undefined });

      // Create a unique new account, so that multiple team members
      // can run tests at the same time without interference.
      const account = await signUp();

      const baseURL = process.env.APP_URL || 'http://127.0.0.1:3000';
      await page.goto(`${baseURL}/sign-in`);
      await page.waitForURL(`${baseURL}/sign-in`);
      await page.evaluate(() =>
        localStorage.setItem(
          'different-timezone-detect-dialog-visible',
          'false'
        )
      );
      // await page.pause();
      await page.waitForLoadState('domcontentloaded');
      await page.getByPlaceholder('Email Address').fill(account.email);
      await page.getByPlaceholder('Password').fill(account.password);
      await page.getByTestId('sign-in-button').click();
      await page.waitForURL(`${baseURL}/`);
      await page.waitForLoadState('domcontentloaded');
      await expect(
        page.getByTestId('dashboard-morning-streak-title')
      ).toBeVisible();
      // end of authentication steps

      // save storage state
      await page.context().storageState({ path: fileName });
      await page.close();

      // run tests
      await use(fileName);

      // delete the user
      await deleteUser();
    },
    { scope: 'worker' }
  ]
});
