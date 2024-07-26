import type { Page } from 'playwright-core';

export async function clickBackdrop(page: Page) {
  // Find all elements by class name "MuiBackdrop-root"
  await page.evaluate(() => {
    const elements =
      document.querySelectorAll<HTMLElement>('.MuiBackdrop-root');
    elements.forEach((element) => element.click());
  });

  await page.waitForTimeout(300);
}
