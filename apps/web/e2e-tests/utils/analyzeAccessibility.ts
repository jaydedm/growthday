import { test, expect } from '../fixtures';
import { Page, TestInfo } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

export async function analyzeAccessibility(
  page: Page,
  testInfo: TestInfo,
  violationCount: number = 0
) {
  await test.step('Check accessibility', async () => {
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      // match rules used in Lighthouse
      .withRules([
        'accesskeys',
        'aria-allowed-role',
        'aria-conditional-attr',
        'aria-deprecated-role',
        'aria-dialog-name',
        'aria-prohibited-attr',
        'aria-treeitem-name',
        'aria-text',
        'color-contrast',
        'empty-heading',
        'heading-order',
        'html-xml-lang-mismatch',
        'identical-links-same-purpose',
        'image-redundant-alt',
        'input-button-name',
        'label-content-name-mismatch',
        'landmark-one-main',
        'link-in-text-block',
        'meta-viewport',
        'select-name',
        'skip-link',
        'tabindex',
        'table-duplicate-name',
        'table-fake-caption',
        'target-size',
        'td-has-header',
      ])
      .analyze();

    // Attach the scan results to the test
    await testInfo.attach('accessibility-scan-results', {
      body: JSON.stringify(results.violations, null, 2),
      contentType: 'application/json',
    });

    expect(results.violations.length).toBeLessThanOrEqual(violationCount);
  });
}
