import { test, expect, Page } from './fixtures-auth';
import { analyzeAccessibility } from './utils/analyzeAccessibility';
import * as Performance from './utils/evaluatePerformance';

test.describe('Search', () => {
  
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForURL('/');
    await page.waitForLoadState('domcontentloaded');
  });

  test('should receive a message when no search results are found', async ({ page }) => {
    await performSearch(page, 'Markusen');

    await expect(page.locator('h5')).toContainText('We couldn\'t find results for "Markusen"');
    await expect(page.getByText('Search again or browse from')).toBeVisible();
  });

  test('should be able to clear search bar', async ({ page }) => {
    await performSearch(page, 'Markusen');

    await expect(page.getByLabel('Clear')).toBeVisible();
    await page.getByLabel('Clear').click();
    await expect(page.getByPlaceholder('Search Topics or Teachers')).toBeEmpty();
  });

  test('should display search results when a search is initiated', async ({ page }) => {
    await performSearch(page, 'High Performance Habits');

    // Sample of search results
    await expect(page.getByRole('link', { name: 'High Performance Habits Builder High Performance Habits Builder Welcome to' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'High Performance Habits Audiobook High Performance Habits Audiobook Access the' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'High Performance Habits: Advanced Habit Training High Performance Habits:' })).toBeVisible();
  });

  // Currently failing in development -- GD3-617
  test.skip("should reset search bar by navigating away from search results", async ({ page }) => {
    await performSearch(page, 'Markusen');
    
    await page.getByTestId('left-nav').getByLabel('Home').click();
    await expect(page.getByPlaceholder('Search Topics or Teachers')).toBeEmpty();
  });

  test('should be able to perform a search and view and interact with the search results', async ({ page }) => {
    //Search
    await performSearch(page, 'High Performance Habits');
    
    //Sample of Results
    await expect(page.getByRole('link', { name: 'High Performance Habits Builder High Performance Habits Builder Welcome to' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'High Performance Habits Audiobook High Performance Habits Audiobook Access the' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'High Performance Habits: Advanced Habit Training High Performance Habits:' })).toBeVisible();
    
    // Interact with a result
    await page.getByRole('link', { name: 'High Performance Habits Builder High Performance Habits Builder Welcome to' }).getByRole('button').click();
    await page.waitForLoadState('domcontentloaded');
    await expect(page.locator('h1')).toContainText('High Performance Habits Builder');
    await expect(page.getByRole('region', { name: 'Video Player' })).toBeVisible();
    await page.locator('.MuiCardContent-root').click();
    await page.getByText('Welcome to Brendon Burchard\'s High Performance Habits Builder!Clarity Habit').click();
    await page.getByTestId('TreeViewCollapseIconIcon').click();
    await expect(page.getByText('Welcome to Brendon Burchard\'s High Performance Habits Builder!Clarity Habit')).toBeVisible();
    await page.getByRole('link', { name: 'Back', exact: true }).click();
  });

// Test for accessibility: WCAG 2.1 AA standards compliance
test('should meet WCAG 2.1 A and AA standards', async ({ page }, testInfo) => {
    await performSearch(page, 'High Performance Habits');
    
    await analyzeAccessibility(page, testInfo, 2);
    });

//Performance Related tests
test('should validate performance metrics for the search page', async ({ page }) => {
    await performSearch(page, 'High Performance Habits');
    
    // Load time
    await test.step('Load time should be acceptable', async () => {
        await Performance.evaluateLoadTime(page, 5000);
    });
    
    // Resource timing
    await test.step('Resource timing should be acceptable', async () => {
        await Performance.evaluateResourcePerformance(page, 2000);
    });
    
    // Paint timing
    await test.step('Paint timing should be acceptable', async () => {
        await Performance.evaluatePaintTiming(page, 2500, 3000);
    });
    
    // Largest contentful paint
    await test.step('Largest contentful paint should be acceptable', async () => {
        await Performance.evaluateLargestContentfulPaint(page, 3000);
    });
    
    // Cumulative layout shift
    await test.step('Cumulative layout shift should be acceptable', async () => {
        await Performance.evaluateCumulativeLayoutShift(page);
    });
    
    // Long tasks
    await test.step('Long tasks should be acceptable', async () => {
        await Performance.evaluateLongTaskPerformance(page);
    });
    
    // Reduce unused JavaScript
    await test.step('Unused JavaScript should be minimal', async () => {
        await Performance.evaluateUnusedJSResources(page);
    });
    
    // Reduce unused CSS
    await test.step('Unused CSS should be minimal', async () => {
        await Performance.evaluateUnusedCSS(page);
    });
    });

});

async function performSearch(page: Page, query: string) {
    await expect(page.getByTestId('search').locator('div').first()).toBeVisible();
    await expect(page.getByPlaceholder('Search Topics or Teachers')).toBeEmpty();
    await page.getByPlaceholder('Search Topics or Teachers').click();
    await page.getByPlaceholder('Search Topics or Teachers').fill(query);
    await page.getByPlaceholder('Search Topics or Teachers').press('Enter');
    await expect(page.getByRole('heading', { name: 'Search Results' })).toBeVisible();
}
