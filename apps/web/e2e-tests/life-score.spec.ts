import { test, expect, Page } from './fixtures-auth';
import { analyzeAccessibility } from './utils/analyzeAccessibility';
import * as Performance from './utils/evaluatePerformance';

test.describe('Life Score', () => {
  // Test for Viewing Life Score Page
  test('should load life score page', async ({ page }) => {
    // Verify that the life score page loads successfully
    await page.goto('/life-scores');
    await page.waitForURL('/life-scores');
    await expect(page.url()).toContain('/life-scores');
    await expect(page.getByTestId('life-scores-title')).toBeDefined();
    await expect(page.getByText('Daily HabitsPAST 30 DAYS0View')).toBeDefined();
    await expect(page.getByText('Weekly ReviewPAST 60')).toBeDefined();
    await expect(page.getByText('Monthly Whole Life HabitsPAST')).toBeDefined();
  });

  test.describe('Daily Lifescore Assessment', () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('/life-scores/assessments/daily');
      await page.waitForURL('/life-scores/assessments/daily');
      expect(page.url()).toContain('/life-scores/assessments/daily');
    });

    const lifescoreMetrics = ['Clarity', 'Energy', 'Necessity', 'Productivity', 'Influence', 'Courage', 'Movement', 'Mood', 'Sleep', 'Nutrition'];

    test('should allow rating for the 10 categories with a clear rating scale (1-5)', async ({ page }) => {
      await expectTenCategoriesWithClearRatings(page, lifescoreMetrics);
    });

    test('should display a functional progress bar (steps 1-10) and redirect to the history page after submission', async ({ page }) => {
      await expectFunctionalProgressBar(page, lifescoreMetrics);
      await page.waitForURL('/life-scores/assessments/history?initialLifescoreType=daily');
      expect(page.url()).toContain('/life-scores/assessments/history?initialLifescoreType=daily');
    });
  });

  test.describe('Weekly Lifescore Assessment', () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('/life-scores/assessments/weekly');
      await page.waitForURL('/life-scores/assessments/weekly');
      expect(page.url()).toContain('/life-scores/assessments/weekly');
    });

    const lifescoreMetrics = ['Clarity', 'energy', 'necessity', 'productivity', 'influence', 'courage'];

    // Test for Weekly Review Life Score
    test('should allow rating for the 6 categories with a 5 different rating scales (1-5)', async ({ page }) => {
      // Test access to the Weekly Life Score section and check if the 6 categories with statements are correctly presented for rating
      const metricLabel = page.getByTestId('lifescore-weekly-assessment-metric');
      expect(metricLabel).toBeDefined();
      expect(lifescoreMetrics.length).toBe(6);

      for (let i = 0; i < lifescoreMetrics.length; i++) {
        await expect(metricLabel).toContainText(lifescoreMetrics[i]);

        for (let j = 0; j < 5; j++) {
          const scoreButtons = page.getByTestId('lifescore-button-group').nth(j).getByRole('button');
          expect(scoreButtons).toHaveCount(5);
          await expect(scoreButtons).toHaveText(['1', '2', '3', '4', '5']);
          await scoreButtons.last().click();
        }

        await page.getByTestId('weekly-assessment-next-button').click();
      }
    });

    test('should display a functional progress bar (steps 1-10) and redirect to the history page after submission', async ({ page }) => {
      // Validate the progress bar functionality and submission process

      for (let i = 0; i < lifescoreMetrics.length; i++) {
        const assessmentStep = page.getByTestId('lifescore-assessment-step');
        expect(assessmentStep).toContainText((i + 1).toString());

        for (let j = 0; j < 5; j++) {
          await page.getByTestId('lifescore-button-group').nth(j).getByRole('button').last().click();
        }

        await page.getByTestId('weekly-assessment-next-button').click();
      }

      await page.waitForURL('/life-scores/assessments/history?initialLifescoreType=weekly');
      expect(page.url()).toContain('/life-scores/assessments/history?initialLifescoreType=weekly');
    });
  });

  test.describe('Monthly Lifescore Assessment', () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('/life-scores/assessments/monthly');
      await page.waitForURL('/life-scores/assessments/monthly');
      expect(page.url()).toContain('/life-scores/assessments/monthly');
    });

    const lifescoreMetrics = ['Health', 'Mental & Emotional', 'Partner & Love', 'Family', 'Friends', 'Mission', 'Experiences', 'Spirit', 'Finances', 'Learning'];

    test('should allow rating for the 10 categories with a clear rating scale (1-5)', async ({ page }) => {
      await expectTenCategoriesWithClearRatings(page, lifescoreMetrics);
    });

    test('should display a functional progress bar (steps 1-10) and redirect to the history page after submission', async ({ page }) => {
      await expectFunctionalProgressBar(page, lifescoreMetrics);
      await page.waitForURL('/life-scores/assessments/history?initialLifescoreType=monthly');
      expect(page.url()).toContain('/life-scores/assessments/history?initialLifescoreType=monthly');
    });

  });

  test.describe('Lifescore History', () => {

    test('should allow daily lifescore history access', async ({ page }) => {
      await page.goto('/life-scores');
      await page.waitForURL('/life-scores');

      await page.getByTestId('lifescore-history-link').first().click();
      await page.waitForURL('/life-scores/assessments/history?initialLifescoreType=daily');
      expect(page.url()).toContain('/life-scores/assessments/history?initialLifescoreType=daily');
    });

    test('should allow weekly lifescore history access', async ({ page }) => {
      await page.goto('/life-scores');
      await page.waitForURL('/life-scores');

      await page.getByTestId('lifescore-history-link').nth(1).click();
      await page.waitForURL('/life-scores/assessments/history?initialLifescoreType=weekly');
      expect(page.url()).toContain('/life-scores/assessments/history?initialLifescoreType=weekly');
    });

    test('should allow monthly lifescore history access', async ({ page }) => {
      await page.goto('/life-scores');
      await page.waitForURL('/life-scores');

      await page.getByTestId('lifescore-history-link').last().click();
      await page.waitForURL('/life-scores/assessments/history?initialLifescoreType=monthly');
      expect(page.url()).toContain('/life-scores/assessments/history?initialLifescoreType=monthly');
    });
  });

  const expectTenCategoriesWithClearRatings = async (page: Page, lifescoreMetrics: Array<string>) => {
    // Test the rating process for the 10 categories, ensuring the rating scale is correctly implemented and understandable
    const metricLabel = page.getByTestId('lifescore-daily-and-monthly-assessment-metric-label');
    expect(metricLabel).toBeDefined();
    expect(lifescoreMetrics.length).toBe(10);

    for (let i = 0; i < lifescoreMetrics.length; i++) {
      await expect(metricLabel).toHaveText(lifescoreMetrics[i]);
      const scoreButtonGroup = page.getByTestId('lifescore-button-group');
      const scoreButtons = scoreButtonGroup.getByRole('button');
      expect(scoreButtons).toHaveCount(5);
      await expect(scoreButtons).toHaveText(['1', '2', '3', '4', '5']);
      await scoreButtons.last().click();
    }
  }

  const expectFunctionalProgressBar = async (page: Page, lifescoreMetrics: Array<string>) => {
    // Validate the functionality of the progress bar and submission process, ensuring users can view a summary after submission
    for (let i = 0; i < lifescoreMetrics.length; i++) {
      const assessmentStep = page.getByTestId('lifescore-assessment-step');
      expect(assessmentStep).toContainText((i + 1).toString());
      const scoreButtonGroup = page.getByTestId('lifescore-button-group');
      await scoreButtonGroup.getByRole('button').last().click();
    }

  }

  // Test for Initial Daily Habits Life Score Submission during Onboarding
  test.skip('should guide new users to the onboarding process including Daily Life Score submission', async ({ page }) => {
    // Verify that new users are automatically guided to the onboarding process after sign-up, which includes the Daily Life Score submission
  });

  test.skip('should clearly explain and provide access to the Daily Life Score introduction', async ({ page }) => {
    // Check if the Daily Life Score introduction and explanation are clear and accessible
  });

  test.skip('should provide improvement suggestions based on low scores after submission', async ({ page }) => {
    // Ensure that users receive suggestions for improvement based on their low scores after submission
  });

  test.skip('should provide a functional history graph with filter capabilities', async ({ page }) => {
    // Verify the functionality of the history graph and its filter capabilities to analyze specific aspects of Life Scores
  });

  // Test for Accessing Improvement Suggestions
  test.skip('should present relevant improvement suggestions after any Life Score submission', async ({ page }) => {
    // After submitting any Life Score, check that users are presented with relevant improvement suggestions
  });

  test.skip('should allow saving or bookmarking improvement suggestions for later reference', async ({ page }) => {
    // Test the functionality to save or bookmark these suggestions for later reference
  });

  // Test for Life Score Activity Management
  test.skip('should allow access and management of Life Score activities with filter options', async ({ page }) => {
    // Ensure users can access and manage their Life Score activities, with options to filter by "Recent," "Daily," "Weekly," and "Monthly."
  });

  test.skip('should provide options to view details, share, write journal entries, or delete Life Score entries', async ({ page }) => {
    // Verify the ability to view details, share, write journal entries, or delete Life Score entries
  });

  // Test for accessibility: WCAG 2.1 AA standards compliance
  test('should meet WCAG 2.1 A and AA standards', async ({ page }, testInfo) => {
    await page.goto('/life-scores');
    await page.waitForURL('/life-scores');

    await analyzeAccessibility(page, testInfo, 3);
  });

  //Performance Related tests
  test('should validate performance metrics for the life score page', async ({ page }) => {
    await page.goto('/life-scores');
  
    // Load time
    await test.step('Load time should be acceptable', async () => {
      await Performance.evaluateLoadTime(page, 6000); //TODO: Reduce
    });
  
    // Resource timing
    await test.step('Resource timing should be acceptable', async () => {
      await Performance.evaluateResourcePerformance(page, 1500); //TODO: Reduce
    });
  
    // Paint timing
    await test.step('Paint timing should be acceptable', async () => {
      await Performance.evaluatePaintTiming(page, 2000); //TODO: Reduce
    });
  
    // Largest contentful paint
    await test.step('Largest contentful paint should be acceptable', async () => {
      await Performance.evaluateLargestContentfulPaint(page);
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
