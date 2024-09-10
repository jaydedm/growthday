import type { Page } from 'playwright-core';
import { expect } from '@playwright/test';
import { clickBackdrop } from './clickBackdrop';

export async function openUserMenu(page: Page) {

  await clickBackdrop(page);
  
  // should display the user menu
  await expect(page.getByTestId('nav-user-profile-menu')).toBeVisible({ timeout: 30000 });

  await page.getByTestId('nav-user-profile-menu').click();
  // wait for open animation to complete
  await page.waitForTimeout(300);

}
