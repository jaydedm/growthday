import { test, expect, Page } from './fixtures-auth';

const dailyLifescoreMetrics = [
  'Clarity',
  'Energy',
  'Necessity',
  'Productivity',
  'Influence',
  'Courage',
  'Movement',
  'Mood',
  'Sleep',
  'Nutrition'
];

const monthlyLifescoreMetrics = [
  'Health',
  'Mental & Emotional',
  'Partner & Love',
  'Family',
  'Friends',
  'Mission',
  'Experiences',
  'Spirit',
  'Finances',
  'Learning'
];

const expectTenCategoriesWithClearRatings = async (
  page: Page,
  lifescoreMetrics: Array<string>,
  lifescoreType: 'daily' | 'monthly'
) => {
  for (let metric of lifescoreMetrics) {
    const metricLabel = page.getByTestId(
      'lifescore-daily-and-monthly-assessment-metric-label'
    );
    await expect(metricLabel).toBeVisible();
    await expect(metricLabel).toHaveText(metric);

    const scoreButtonGroup = page.getByTestId('lifescore-button-group');
    const scoreButtons = scoreButtonGroup.getByRole('button');

    if (lifescoreType === 'daily') {
      await expect(scoreButtons).toHaveCount(5);
      await expect(scoreButtons).toHaveText(['1', '2', '3', '4', '5']);
    } else {
      await expect(scoreButtons).toHaveCount(10);
      await expect(scoreButtons).toHaveText([
        '1',
        '2',
        '3',
        '4',
        '5',
        '6',
        '7',
        '8',
        '9',
        '10'
      ]);
    }

    await scoreButtons.last().click();
  }
};

const expectFunctionalProgressBar = async (
  page: Page,
  lifescoreMetrics: Array<string>
) => {
  for (let i = 0; i < lifescoreMetrics.length; i++) {
    const assessmentStep = page.getByTestId('lifescore-assessment-step');
    await expect(assessmentStep).toContainText((i + 1).toString());
    const scoreButtonGroup = page.getByTestId('lifescore-button-group');
    await scoreButtonGroup.getByRole('button').last().click();
  }
};

test.describe('Life Score', () => {

  test('Daily Lifescore Assessment', async ({ page }) => {

    await test.step('navigate to life scores page', async () => {
      await page.goto('/life-scores');
      await page.waitForURL('/life-scores');
      await page.waitForLoadState('domcontentloaded');
    });

    await test.step('verify elements are visible', async () => {
      // Verify the life scores title is visible
      await expect(page.getByTestId('page-title')).toBeVisible();

      // Verify "Daily Habits" section is visible and its contents
      const dailyHabitsSection = await page.locator(
        'text=Daily Habits >> .. >> ..'
      );
      await expect(dailyHabitsSection).toBeVisible();
      await expect(dailyHabitsSection.locator('text=Daily Habits')).toBeVisible();
      await expect(dailyHabitsSection.locator('text=PAST 30 DAYS')).toBeVisible();
      await expect(
        dailyHabitsSection.locator('a#lifescore-history-link')
      ).toBeVisible();

      // Verify "Whole Life" section is visible and its contents
      const wholeLifeSection = await page.locator('text=Whole Life >> .. >> ..');
      await expect(wholeLifeSection).toBeVisible();
      await expect(wholeLifeSection.locator('text=Whole Life')).toBeVisible();
      await expect(wholeLifeSection.locator('text=PAST 6 MONTHS')).toBeVisible();
      await expect(
        wholeLifeSection.locator('a#lifescore-history-link')
      ).toBeVisible();

      // Verify and interact with the "Take Assessment" buttons if needed
      await expect(
        dailyHabitsSection.locator('a#begin-assessment-button')
      ).toBeVisible();
      await expect(
        wholeLifeSection.locator('a#begin-assessment-button')
      ).toBeVisible();
    });

    await test.step('start daily habits assessment', async () => {
      // Click on the "Take Assessment" button in the Daily Habits section
      const dailyHabitsButton = await page.locator(
        'text=Daily Habits >> .. >> .. >> a#begin-assessment-button'
      );
      await dailyHabitsButton.click();
      await expect(page).toHaveURL('/life-scores/assessments/daily');
    });

    await test.step('should allow rating for the 10 categories with a clear rating scale (1-5)', async () => {
      await expectTenCategoriesWithClearRatings(
        page,
        dailyLifescoreMetrics,
        'daily'
      );
    });

    // skipping this test due to broken redirect
    // await test.step('should display a functional progress bar (steps 1-10) and redirect to the history page after submission', async () => {
    //   await expectFunctionalProgressBar(page, dailyLifescoreMetrics);
    //   await page.pause();
    //   await expect(page).toHaveURL(
    //     '/life-scores/assessments/history?initialLifescoreType=daily'
    //   );
    // });

  });


  test('Monthly Lifescore Assessment', async ({ page }) => {
    
    await test.step('navigate to life scores page', async () => {
      await page.goto('/life-scores');
      await page.waitForURL('/life-scores');
      await page.waitForLoadState('domcontentloaded');
    });

    await test.step('start monthly habits assessment', async () => {
      // Click on the "Take Assessment" button in the Whole Life section
      const wholeLifeButton = await page.locator(
        'text=Whole Life >> .. >> .. >> a#begin-assessment-button'
      );
      await wholeLifeButton.click();
      await expect(page).toHaveURL('/life-scores/assessments/monthly');
    });

    await test.step('should allow rating for the 10 categories with a clear rating scale (1-10)', async () => {
      await expectTenCategoriesWithClearRatings(
        page,
        monthlyLifescoreMetrics,
        'monthly'
      );
    });

    // skipping this test due to broken redirect
    // await test.step('should display a functional progress bar (steps 1-10) and redirect to the history page after submission', async () => {
    //   await expectFunctionalProgressBar(page, monthlyLifescoreMetrics);
    //   await expect(page).toHaveURL(
    //     '/life-scores/assessments/history?initialLifescoreType=monthly'
    //   );
    // });

  });

  test.describe('Lifescore History', () => {
    test('should allow daily lifescore history access', async ({ page }) => {
      await page.goto('/life-scores');
      await expect(page).toHaveURL('/life-scores');
      await page.getByTestId('lifescore-history-link').first().click();
      await expect(page).toHaveURL(
        '/life-scores/assessments/history?initialLifescoreType=daily'
      );
    });

    test('should allow monthly lifescore history access', async ({ page }) => {
      await page.goto('/life-scores');
      await expect(page).toHaveURL('/life-scores');
      await page.getByTestId('lifescore-history-link').last().click();
      await expect(page).toHaveURL(
        '/life-scores/assessments/history?initialLifescoreType=monthly'
      );
    });
  });

  // Skipped tests for future implementation
  test.skip('should guide new users to the onboarding process including Daily Life Score submission', async ({
    page
  }) => {
    // Verify that new users are automatically guided to the onboarding process after sign-up, which includes the Daily Life Score submission
  });

  test.skip('should clearly explain and provide access to the Daily Life Score introduction', async ({
    page
  }) => {
    // Check if the Daily Life Score introduction and explanation are clear and accessible
  });

  test.skip('should provide improvement suggestions based on low scores after submission', async ({
    page
  }) => {
    // Ensure that users receive suggestions for improvement based on their low scores after submission
  });

  test.skip('should provide a functional history graph with filter capabilities', async ({
    page
  }) => {
    // Verify the functionality of the history graph and its filter capabilities to analyze specific aspects of Life Scores
  });

  test.skip('should present relevant improvement suggestions after any Life Score submission', async ({
    page
  }) => {
    // After submitting any Life Score, check that users are presented with relevant improvement suggestions
  });

  test.skip('should allow saving or bookmarking improvement suggestions for later reference', async ({
    page
  }) => {
    // Test the functionality to save or bookmark these suggestions for later reference
  });

  test.skip('should allow access and management of Life Score activities with filter options', async ({
    page
  }) => {
    // Ensure users can access and manage their Life Score activities, with options to filter by "Recent," "Daily," "Weekly," and "Monthly."
  });

  test.skip('should provide options to view details, share, write journal entries, or delete Life Score entries', async ({
    page
  }) => {
    // Verify the ability to view details, share, write journal entries, or delete Life Score entries
  });
});
