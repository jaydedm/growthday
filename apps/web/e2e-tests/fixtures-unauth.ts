import { test as baseTest } from '@playwright/test';
import Chance from 'chance';
import { deleteUser, isSignupRequest, signIn } from './utils/auth';

export * from '@playwright/test';

const chance = new Chance();

export const test = baseTest.extend<{
  userData: { email: string; password: string; isSignedIn: boolean };
}>({
  userData: async ({}, use, testInfo) => {
    const email = chance.email({ domain: 'mailinator.com', length: 8 });
    await use({ email, password: 'Te$t1234', isSignedIn: false });
  },
  page: async ({ page, userData, browser }, use, testInfo) => {
    // await page.route('**/*', async (route, request) => {
    //   if (isSignupRequest(request)) {
    //     const postData = request.postDataJSON();
    //     userData.password = postData.Password;
    //   }
    //   await route.continue();
    // });
    await use(page);
    await page.close();

    if (userData.email && userData.password) {
      if (!userData.isSignedIn) {
        await signIn(userData.email, userData.password);
      }
      await deleteUser();
    }
  },
});
