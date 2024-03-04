import { test, expect } from '@playwright/test';

const unverifiedStriver = {
  email: 'unverified@mailinator.com',
  password: 'Te$t1234'
};

const striver = {
  email: 'test-user@mailinator.com',
  password: 'Te$t1234'
};

test.describe('sign in page', () => {

  test('has title and locale subpath', async ({ page }) => {
    await page.goto('/sign-in');
    await expect(page).toHaveTitle(/GrowthDay Personal Development/);
    await expect(page.url()).toContain('en-US');
  });

  test('can sign in successfully', async ({ page }) => {
    await page.goto('/sign-in');
    await page.getByPlaceholder('Email Address').fill(striver.email);
    await page.getByPlaceholder('Password').fill(striver.password);
    await page.getByTestId('sign-in-button').click();
    await expect(page.getByTestId('home-title')).toBeVisible();
  });

  test('can see error message when email is missing', async ({ page }) => {
    await page.goto('/sign-in');
    await page.getByPlaceholder('Email Address').fill('');
    await page.getByPlaceholder('Password').fill(striver.password);
    await page.getByTestId('sign-in-button').click();
    await expect(page.getByTestId('home-title')).not.toBeVisible();
    await expect(page.getByTestId('alert')).toContainText('Username required to sign in.');
  });
  
  test('can see error message when password is missing', async ({ page }) => {
    await page.goto('/sign-in');
    await page.getByPlaceholder('Email Address').fill(striver.email);
    await page.getByPlaceholder('Password').fill('');
    await page.getByTestId('sign-in-button').click();
    await expect(page.getByTestId('home-title')).not.toBeVisible();
    await expect(page.getByTestId('alert')).toContainText('Password required to sign in.');
  });

  test('can see error message when password is incorrect', async ({ page }) => {
    await page.goto('/sign-in');
    await page.getByPlaceholder('Email Address').fill(striver.email);
    await page.getByPlaceholder('Password').fill('incorrect');
    await page.getByTestId('sign-in-button').click();
    await expect(page.getByTestId('home-title')).not.toBeVisible();
    await expect(page.getByTestId('alert')).toContainText('Incorrect username or password.');
  });

  test('can see error message when user is unverified', async ({ page }) => {
    await page.goto('/sign-in');
    await page.getByPlaceholder('Email Address').fill(unverifiedStriver.email);
    await page.getByPlaceholder('Password').fill(unverifiedStriver.password);
    await page.getByTestId('sign-in-button').click();
    await expect(page.getByTestId('home-title')).not.toBeVisible();
    await expect(page.getByTestId('alert')).toContainText('Password reset required to sign in.');
  });

});
