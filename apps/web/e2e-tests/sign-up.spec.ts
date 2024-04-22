// import { Page } from 'playwright-core';
// import { test, expect } from './fixtures-unauth';
// import { isSignupRequest, signUp } from './utils/auth';

// function checkIfSignupRequestMade(
//   page: Page,
//   requestMade: { current: boolean }
// ) {
//   page.on('request', async (request) => {
//     if (isSignupRequest(request)) {
//       requestMade.current = true;
//     }
//   });
// }

// test.describe('User Signup Flow', () => {
//   test('user can sign up successfully', async ({ page, userData }) => {
//     await page.goto('/sign-up');
//     await page.getByPlaceholder('Email Address').fill(userData.email);
//     await page.getByTestId('sign-up-button').click();
//     await page.waitForURL('/plan');
//   });

//   test('sign-up with missing email shows error', async ({ page }) => {
//     const requestMade = { current: false };
//     checkIfSignupRequestMade(page, requestMade);

//     await page.goto('/sign-up');
//     await page.getByTestId('sign-up-button').click();

//     await page.waitForTimeout(1000); // wait for making sure no network request is made
//     expect(requestMade.current).toBeFalsy();

//     const errorMessage = page.getByText('Required');
//     await expect(errorMessage).toBeVisible();
//   });

//   test('sign-up with invalid email format shows error', async ({ page }) => {
//     const requestMade = { current: false };
//     checkIfSignupRequestMade(page, requestMade);

//     await page.goto('/sign-up');
//     await page.getByPlaceholder('Email Address').fill('invalid-email');
//     await page.getByTestId('sign-up-button').click();

//     await page.waitForTimeout(1000); // wait for making sure no network request is made
//     expect(requestMade.current).toBeFalsy();

//     const errorMessage = page.getByText('Should be a valid email address');
//     await expect(errorMessage).toBeVisible();
//   });

//   test('sign-up with an existing email shows error', async ({
//     page,
//     userData,
//   }) => {
//     await signUp(userData.email);
//     userData.isSignedIn = true;

//     await page.goto('/sign-up');
//     await page.getByPlaceholder('Email Address').fill(userData.email);
//     await page.getByTestId('sign-up-button').click();
//     const errorMessage = page.getByText(
//       'An account with this email already exists.'
//     );
//     await expect(errorMessage).toBeVisible();
//   });
// });
