import type { Page } from 'playwright-core';
import { clickBackdrop } from './clickBackdrop';

export async function openUserMenu(page: Page) {
  await clickBackdrop(page);

  // should display the user menu
  const userMenu = page.getByTestId('nav-user-profile-menu');

  await userMenu.click();
  // wait for open animation to complete
  await page.waitForTimeout(300);

  return userMenu;
}
