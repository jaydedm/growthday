// import { planData } from '@/app/[lang]/(setup)/plan/components/plan-data';
// import { test, expect } from './fixtures-unauth';

// test.describe('Plan Buy Flow', () => {
//   test.beforeEach(async ({ page, userData }) => {
//     await page.goto('/sign-up');
//     await page.getByPlaceholder('Email Address').fill(userData.email);
//     await page.getByTestId('sign-up-button').click();
//     await page.waitForURL('/plan');
//   });

//   test('should allow user to select subscription plans', async ({ page }) => {
//     await page.goto('/plan');
//     for (let i = 0; i < planData.length; i++) {
//       const { id } = planData[i];
//       await page.getByTestId(`plan-select-${id}`).click();
//       await expect(page.getByTestId(`plan-select-${id}`)).toHaveClass(
//         /Mui-selected/
//       );
//       await expect(page.getByTestId(`plan-content-${id}`)).toBeVisible();
//     }
//   });

//   test('should only display first subscription plan as selected while others remain hidden', async ({
//     page,
//   }) => {
//     await page.goto('/plan');
//     for (let i = 1; i < planData.length; i++) {
//       const { id } = planData[i];
//       await expect(page.getByTestId(`plan-select-${id}`)).not.toHaveClass(
//         /Mui-selected/
//       );
//       await expect(page.getByTestId(`plan-content-${id}`)).not.toBeVisible();
//     }
//   });

//   test('should log out user and redirect to /sign-out and then to /', async ({
//     page,
//   }) => {
//     await page.goto('/plan');
//     await page.getByTestId('logout-button').click();
//     await page.waitForURL('/sign-out');
//     await page.waitForURL('/');
//   });

//   test('should start subscription and take user to /profile page', async ({
//     page,
//   }) => {
//     await page.goto('/plan');
//     await page.getByTestId('buy-subscription-button').click();
//     await page.waitForURL('/profile');
//   });
// });
