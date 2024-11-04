import { test, expect } from './fixtures-unauth';

test.describe('Profile Flow', () => {
  test.beforeEach(async ({ page, userAccount }) => {
    await page.goto('/sign-up?forced=true');
    await page.getByPlaceholder('Email Address').fill(userAccount.email);
    await page.getByPlaceholder('Password').fill(userAccount.password);
    await page.getByTestId('sign-up-button').click();
    await page.waitForURL('/');
  });

  test.skip('should show error for empty fields', async ({ page }) => {
    await page.goto('/profile/complete');
    await page.getByTestId('complete-profile-button').click();
    await expect(page.getByText('Required')).toHaveCount(3);
  });

  test.skip('should show error for invalid password format', async ({
    page
  }) => {
    await page.goto('/profile/complete');
    await page.getByPlaceholder('Enter Password').fill('123'); // Assuming this is an invalid password format
    await page.getByTestId('complete-profile-button').click();
    await expect(
      page.getByText(
        'Choose a password with at least 8 characters. Choose a mixture of upper and lower case letters, numbers, and symbols.'
      )
    ).toBeVisible();
  });

  test.skip('should show error for empty or invalid phone number', async ({
    page
  }) => {
    await page.goto('/profile/complete');
    await page.getByPlaceholder('Enter Phone Number').fill('12345');
    await page.getByTestId('complete-profile-button').click();
    await expect(
      page.getByText('Should be a valid phone number')
    ).toBeVisible();
  });

  test.skip('should complete profile and redirect on valid input', async ({
    page,
    userAccount
  }) => {
    await page.goto('/profile');
    await page.getByPlaceholder('Enter First Name').fill('Test');
    await page.getByPlaceholder('Enter Last Name').fill('User');
    await page.getByPlaceholder('Enter Password').fill(userAccount.password);
    await page.getByPlaceholder('Enter Phone Number').fill('+12345678900');
    await page.getByTestId('complete-profile-button').click();
    await expect(page).toHaveURL('/');
  });
});
