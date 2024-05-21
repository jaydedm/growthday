// import { test, expect } from './fixtures';
// import { getCurrentUser, signOut } from './utils/auth';
// import { Page } from '@playwright/test';

// const wait = 30000;

// async function signIn(page: Page, email: string, password: string) {
//   await page.goto('/sign-in');
//   await page.getByPlaceholder('Email Address').fill(email);
//   await page.getByPlaceholder('Password').fill(password);
//   await page.getByTestId('sign-in-button').click();
// }

// test.describe('sign in page', () => {
//   let striver: any;

//   test.beforeEach(async ({page}) => {
//     const currentUser = await getCurrentUser();
//     striver = {
//       email: currentUser?.signInDetails?.loginId,
//       password: 'Te$t1234'
//     }
//   })

//   test('can sign in successfully', async ({ page }) => {
//     await signIn(page, striver.email, striver.password);
//     await expect(page.getByTestId('home-message')).toBeVisible();
//   });

//   test('can see error message when email is missing', async ({ page }) => {
//     await signIn(page, '', striver.password);
//     await expect(page.getByTestId('home-message')).not.toBeVisible();
//   });
  
//   test('can see error message when password is missing', async ({ page }) => {
//     await signIn(page, striver.email, '');
//     await expect(page.getByTestId('home-message')).not.toBeVisible();
//   });

//   test('can see error message when password is incorrect', async ({ page }) => {
//     await signIn(page, striver.email, 'incorrect');
//     await expect(page.getByTestId('home-message')).not.toBeVisible();
//   });

// });
