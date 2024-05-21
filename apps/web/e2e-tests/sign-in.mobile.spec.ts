// import { test, expect } from './fixtures';
// import { getCurrentUser, signOut } from './utils/auth';

// const wait = 30000;

// test.describe('sign in page', () => {
//   let striver: any;

//   test.beforeEach(async () => {
//     const currentUser = await getCurrentUser();
//     striver = {
//       email: currentUser?.signInDetails?.loginId,
//       password: 'Te$t1234'
//     }
//   })

//   test('can sign in successfully', async ({ page }) => {
//     await page.goto('/sign-in');
//     await page.getByPlaceholder('Email Address').fill(striver.email);
//     await page.getByPlaceholder('Password').fill(striver.password);
//     await page.getByTestId('sign-in-button').click();
//     await expect(page.getByTestId('home-message')).toBeVisible();
//   });

//   test('can see error message when email is missing', async ({ page }) => {
//     await page.goto('/sign-in');
//     await page.getByPlaceholder('Email Address').fill('');
//     await page.getByPlaceholder('Password').fill(striver.password);
//     await page.getByTestId('sign-in-button').click();
//     await expect(page.getByTestId('home-message')).not.toBeVisible();
//   });
  
//   test('can see error message when password is missing', async ({ page }) => {
//     await page.goto('/sign-in');
//     await page.getByPlaceholder('Email Address').fill(striver.email);
//     await page.getByPlaceholder('Password').fill('');
//     await page.getByTestId('sign-in-button').click();
//     await expect(page.getByTestId('home-message')).not.toBeVisible();
//   });

//   test('can see error message when password is incorrect', async ({ page }) => {
//     await page.goto('/sign-in');
//     await page.getByPlaceholder('Email Address').fill(striver.email);
//     await page.getByPlaceholder('Password').fill('incorrect');
//     await page.getByTestId('sign-in-button').click();
//     await expect(page.getByTestId('home-message')).not.toBeVisible();
//   });

// });
