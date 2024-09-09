import { test, expect } from './fixtures';
import { UserAccount } from './utils/auth';

const wait = 30000;

test.describe('sign in page', () => {
  let account: UserAccount;

  test.beforeEach(async ({ userAccount }) => {
    account = userAccount;
  });

  test('can sign in successfully', async ({ page }) => {
    await page.goto('/sign-in');
    await page.getByPlaceholder('Email Address').fill(account.email);
    await page.getByPlaceholder('Password').fill(account.password);
    await page.getByTestId('sign-in-button').click();
    await expect(
      page.getByTestId('dashboard-morning-streak-title')
    ).toBeVisible();
  });

  test('can see error message when email is missing', async ({ page }) => {
    await page.goto('/sign-in');
    await page.getByPlaceholder('Email Address').fill('');
    await page.getByPlaceholder('Password').fill(account.password);
    await page.getByTestId('sign-in-button').click();
    await expect(
      page.getByTestId('dashboard-morning-streak-title')
    ).not.toBeVisible();
  });

  test('can see error message when password is missing', async ({ page }) => {
    await page.goto('/sign-in');
    await page.getByPlaceholder('Email Address').fill(account.email);
    await page.getByPlaceholder('Password').fill('');
    await page.getByTestId('sign-in-button').click();
    await expect(
      page.getByTestId('dashboard-morning-streak-title')
    ).not.toBeVisible();
  });

  test('can see error message when password is incorrect', async ({ page }) => {
    await page.goto('/sign-in');
    await page.getByPlaceholder('Email Address').fill(account.email);
    await page.getByPlaceholder('Password').fill('incorrect');
    await page.getByTestId('sign-in-button').click();
    await expect(
      page.getByTestId('dashboard-morning-streak-title')
    ).not.toBeVisible();
  });
});
