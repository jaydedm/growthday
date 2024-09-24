import { test, expect, Page } from './fixtures-auth';

test.describe('Search', () => {

  test('Search', async ({
    page
  }) => {

    await test.step('navigate to landing page', async () => {
      await page.goto('/');
      await page.waitForURL('/');
      await page.waitForLoadState('domcontentloaded');
    });

    await test.step('should receive a message when no search results are found', async () => {
      await performSearch(page, 'Markusen');

      await expect(page.locator('h5')).toContainText(
        'We couldn\'t find results for "Markusen"'
      );
      await expect(page.getByText('Search again or browse from')).toBeVisible();
    });

    await test.step('navigate to landing page', async () => {
      await page.goto('/');
      await page.waitForURL('/');
      await page.waitForLoadState('domcontentloaded');
    });

    await test.step('should be able to clear search bar', async () => {
      await performSearch(page, 'Markusen');

      await expect(page.getByLabel('Clear')).toBeVisible();
      await page.getByLabel('Clear').click();
      await expect(
        page.getByPlaceholder('Search Topics or Teachers')
      ).toBeEmpty();
    });

    await test.step('should display search results when a search is initiated', async () => {
      // test.setTimeout(60000);
      await performSearch(page, 'High Performance Habits');

      // Sample of search results
      await expect(
        page.getByRole('link', {
          name: 'High Performance Habits Builder High Performance Habits Builder Welcome to'
        })
      ).toBeVisible();
      await expect(
        page.getByRole('link', {
          name: 'High Performance Habits Audiobook High Performance Habits Audiobook Access the'
        })
      ).toBeVisible();
      await expect(
        page.getByRole('link', {
          name: 'High Performance Habits: Advanced Habit Training High Performance Habits:'
        })
      ).toBeVisible();
    });

    await test.step('navigate to landing page', async () => {
      await page.goto('/');
      await page.waitForURL('/');
      await page.waitForLoadState('domcontentloaded');
    });

    await test.step('should be able to perform a search and view and interact with the search results', async () => {
      //Search
      await performSearch(page, 'High Performance Habits');

      //Sample of Results
      await expect(
        page.getByRole('link', {
          name: 'High Performance Habits Builder High Performance Habits Builder Welcome to'
        })
      ).toBeVisible();
      await expect(
        page.getByRole('link', {
          name: 'High Performance Habits Audiobook High Performance Habits Audiobook Access the'
        })
      ).toBeVisible();
      await expect(
        page.getByRole('link', {
          name: 'High Performance Habits: Advanced Habit Training High Performance Habits:'
        })
      ).toBeVisible();

      // Interact with a result
      await page
        .getByRole('link', {
          name: 'High Performance Habits Builder High Performance Habits Builder Welcome to'
        })
        .getByRole('button')
        .click();
      await page.waitForLoadState('domcontentloaded');
      await expect(page.locator('h1')).toContainText(
        'High Performance Habits Builder'
      , { timeout: 10000 });
      await expect(
        page.getByRole('region', { name: 'Video Player' })
      ).toBeVisible();
      await page.locator('.MuiCardContent-root').click();
      await page
        .getByText(
          "Welcome to Brendon Burchard's High Performance Habits Builder!Clarity Habit"
        )
        .click();
      await page.getByTestId('TreeViewCollapseIconIcon').click();
      await expect(
        page.getByText(
          "Welcome to Brendon Burchard's High Performance Habits Builder!Clarity Habit"
        )
      ).toBeVisible();
      await page
        .getByLabel('Breadcrumbs')
        .getByRole('link', { name: 'Learn', exact: true })
        .click();
    });

    // Currently failing in development -- GD3-617
    // await test.step('should reset search bar by navigating away from search results', async () => {
    //   await performSearch(page, 'Markusen');

    //   await page.getByTestId('left-nav').getByLabel('Home').click();
    //   await expect(
    //     page.getByPlaceholder('Search Topics or Teachers')
    //   ).toBeEmpty();
    // });
  });

});

async function performSearch(page: Page, query: string) {
  await expect(page.getByTestId('search').locator('div').first()).toBeVisible();
  await expect(page.getByPlaceholder('Search Topics or Teachers')).toBeEmpty();
  await page.getByPlaceholder('Search Topics or Teachers').click();
  await page.getByPlaceholder('Search Topics or Teachers').fill(query);
  await page.getByPlaceholder('Search Topics or Teachers').press('Enter');
  await expect(
    page.getByRole('heading', { name: 'Search Results' })
  ).toBeVisible();
}
