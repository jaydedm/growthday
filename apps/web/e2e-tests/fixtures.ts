import { test as baseTest, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { Amplify } from 'aws-amplify';
import { signUp, signIn, getCurrentUser } from 'aws-amplify/auth';
import config from '@/amplifyconfiguration.json';

Amplify.configure(config);

export * from '@playwright/test';

async function acquireAccount(id: number) {
  const email = `test-${id}@mailinator.com`;
  const password = 'Te$t1234';
  try {
    const { userId } = await signUp({
      username: email,
      password: password,
      options: {
        userAttributes: {
          email: email,
          phone_number: '+19876543210'
        },
        autoSignIn: true
      }
    });
    return {
      email,
      password,
      userId,
      id
    };
  } catch (e) {
    await signIn({ username: email, password });
    const { userId } = await getCurrentUser();
    return {
      email,
      password,
      userId,
      id
    };
  }
}

export const test = baseTest.extend<{}, { workerStorageState: string }>({
  // Use the same storage state for all tests in this worker.
  storageState: ({ workerStorageState }, use) => use(workerStorageState),

  // Authenticate once per worker with a worker-scoped fixture.
  workerStorageState: [async ({ browser }, use) => {
    // Use parallelIndex as a unique identifier for each worker.
    const id = test.info().parallelIndex;
    const fileName = path.resolve(test.info().project.outputDir, `.auth/${id}.json`);

    if (fs.existsSync(fileName)) {
      // Reuse existing authentication state if any.
      await use(fileName);
      return;
    }

    // Important: make sure we authenticate in a clean environment by unsetting storage state.
    const page = await browser.newPage({ storageState: undefined });

    // Acquire a unique account, for example create a new one.
    // Alternatively, you can have a list of precreated accounts for testing.
    // Make sure that accounts are unique, so that multiple team members
    // can run tests at the same time without interference.
    const account = await acquireAccount(id);

    // authentication steps
    await page.goto('http://localhost:3000/sign-in');
    await page.getByPlaceholder('Email Address').fill(account.email);
    await page.getByPlaceholder('Password').fill(account.password);
    await page.getByTestId('sign-in-button').click();
    await expect(page.getByTestId('home-title')).toBeVisible();

    // End of authentication steps.

    await page.context().storageState({ path: fileName });
    await page.close();
    await use(fileName);
  }, { scope: 'worker' }],
});