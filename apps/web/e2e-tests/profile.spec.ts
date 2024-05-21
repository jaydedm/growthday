// import { test, expect } from './fixtures-unauth';

// test.describe('Profile Flow', () => {
//   test.beforeEach(async ({ page, userData }) => {
//     await page.goto('/sign-up');
//     await page.getByPlaceholder('Email Address').fill(userData.email);
//     await page.getByTestId('sign-up-button').click();
//     await page.waitForURL('/plan');
//   });

//   test('should show error for empty fields', async ({ page }) => {
//     await page.goto('/profile');
//     await page.getByTestId('complete-profile-button').click();
//     await expect(page.getByText('Required')).toHaveCount(3);
//   });

//   test('should show error for invalid password format', async ({ page }) => {
//     await page.goto('/profile');
//     await page.getByPlaceholder('Create Password').fill('123'); // Assuming this is an invalid password format
//     await page.getByTestId('complete-profile-button').click();
//     await expect(
//       page.getByText(
//         'Choose a password with at least 8 characters. Choose a mixture of upper and lower case letters, numbers, and symbols.'
//       )
//     ).toBeVisible();
//   });

//   test('should show error for empty or invalid phone number', async ({
//     page,
//   }) => {
//     await page.goto('/profile');
//     await page.getByPlaceholder('Phone Number').fill('12345');
//     await page.getByTestId('complete-profile-button').click();
//     await expect(
//       page.getByText('Should be a valid phone number')
//     ).toBeVisible();
//   });

//   test('should complete profile and redirect on valid input', async ({
//     page,
//     userData,
//   }) => {
//     userData.password = 'Te$t1234';

//     await page.goto('/profile');
//     await page.getByPlaceholder('Full Name').fill('Test User');
//     await page.getByPlaceholder('Create Password').fill(userData.password);
//     await page.getByPlaceholder('Phone Number').fill('+12345678900');
//     await page.getByTestId('complete-profile-button').click();
//     await expect(page).toHaveURL('/');
//   });
// });
