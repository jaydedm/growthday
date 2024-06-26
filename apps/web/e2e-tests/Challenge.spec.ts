import { test, expect } from './fixtures-auth';
import { analyzeAccessibility } from './utils/analyzeAccessibility';
import * as Performance from './utils/evaluatePerformance';

test.describe('Challenge', () => {

  // Test for Viewing Challenge Page
   test('should load challenge page', async ({ page }) => {
    // Verify that the challenge page loads successfully
    await page.goto('/challenges');
    await page.waitForURL('/challenges');
    await expect(page.url()).toContain('/challenges');
    await expect(page.getByTestId('challenge-title')).toBeDefined();
  });

  // Test for Joining a Challenge
  test.skip('should display available challenges on the challenge landing page', async ({ page }) => {
    // Verify that the challenge landing page displays available challenges
  });

  test.skip('should display challenge details (objectives, duration, tasks) before joining', async ({ page }) => {
    // Ensure challenge details (objectives, duration, tasks) are visible before joining
  });

  test.skip('should allow joining a challenge with a single click/tap and provide a confirmation message', async ({ page }) => {
    // Test the join challenge functionality with a single click/tap and confirm the user receives a confirmation message
  });

  test.skip('should provide immediate access to challenge tasks upon joining', async ({ page }) => {
    // Check if the user can immediately access challenge tasks upon joining
  });

  // Test for Accessing Challenge Content
  test.skip('should provide access to challenge-related content (videos, documents, notes) within the challenge interface', async ({ page }) => {
    // Validate that challenge-related content (videos, documents, notes) is accessible within the challenge interface
  });

  test.skip('should clearly mark and restrict access to exclusive content to participants only', async ({ page }) => {
    // Check that exclusive content is clearly marked and accessible only to participants
  });

  test.skip('should provide notifications or prompts when new content is available', async ({ page }) => {
    // Ensure notifications or prompts are received when new content is available
  });

  // Test for Engaging with Challenge Tasks
  test.skip('should provide access to different types of tasks (videos, journals, goals) within the challenge interface', async ({ page }) => {
    // Test access to different types of tasks (videos, journals, goals) within the challenge interface
  });

  test.skip('should provide prompts for reflection and writing in journal tasks', async ({ page }) => {
    // Verify journal tasks provide prompts for reflection and writing
  });

  test.skip('should allow marking tasks as done with progress tracked accurately', async ({ page }) => {
    // Confirm tasks can be completed and marked as done, with progress tracked accurately
  });

  test.skip('should lock tasks for future days and make them accessible only on the corresponding day', async ({ page }) => {
    // Ensure tasks for future days are locked and become accessible only on the corresponding day
  });

  // Test for Completing Daily Tasks
  test.skip('should allow viewing and marking daily tasks as completed', async ({ page }) => {
    // Check that daily tasks are viewable and can be marked as completed
  });

  test.skip('should save progress automatically and award GrowthCoins upon task completion', async ({ page }) => {
    // Ensure progress is saved automatically and GrowthCoins are earned upon task completion
  });

  test.skip('should display accumulated GrowthCoins and overall challenge progress', async ({ page }) => {
    // Verify the user can view their accumulated GrowthCoins and overall challenge progress
  });

  // Test for Completing a Challenge
  test.skip('should display a summary of achievements and earned GrowthCoins upon challenge completion', async ({ page }) => {
    // Test completion of a challenge and ensure a summary of achievements and earned GrowthCoins is displayed
  });

  test.skip('should provide a digital certificate or badge and option to share the achievement on social media', async ({ page }) => {
    // Confirm receipt of a digital certificate or badge and the option to share the achievement on social media
  });

  // Test for Community Interaction and Sharing
  test.skip('should allow posting and viewing comments within the challenge', async ({ page }) => {
    // Test posting and viewing comments within the challenge to ensure community engagement
  });

  test.skip('should allow replying to and liking comments, with proper moderation', async ({ page }) => {
    // Verify functionality to reply to and like comments, and check the moderation of the community section
  });

  test.skip('should provide a feature for sharing the challenge on social media or with friends', async ({ page }) => {
    // Test the sharing feature for sharing the challenge on social media or with friends
  });

  // Test for Utilizing the Challenge Notes Section
  test.skip('should provide access to a personal notes section within each challenge', async ({ page }) => {
    // Ensure that a personal notes section is accessible within each challenge
  });

  test.skip('should allow adding, editing, and deleting notes within the challenge', async ({ page }) => {
    // Test adding, editing, and deleting notes functionality
  });

  test.skip('should ensure notes are private and visible only to the user who created them', async ({ page }) => {
    // Confirm that notes are private and visible only to the user who created them
  });

  // Test for Understanding Rewards
  test.skip('should clearly display rewards and their criteria', async ({ page }) => {
    // Verify that rewards and their criteria are displayed clearly
  });

  test.skip('should provide notifications or cues when close to achieving a reward', async ({ page }) => {
    // Test notification or cue visibility when close to achieving a reward
  });

  test.skip('should immediately notify upon meeting the criteria for a reward', async ({ page }) => {
    // Confirm immediate notification upon meeting the criteria for a reward
  });

  // Test for accessibility: WCAG 2.1 AA standards compliance
  test('should meet WCAG 2.1 A and AA standards', async ({ page }, testInfo) => {
    await page.goto('/challenges');
    await page.waitForURL('/challenges');
    
    await analyzeAccessibility(page, testInfo, 2);
  });

  //Performance Related tests
  test('should validate performance metrics for the challenges page', async ({ page }) => {
    await page.goto('/challenges');
  
    // Load time
    await test.step('Load time should be acceptable', async () => {
      await Performance.evaluateLoadTime(page, 3000); //TODO: Reduce
    });
  
    // Resource timing
    await test.step('Resource timing should be acceptable', async () => {
      await Performance.evaluateResourcePerformance(page, 2500); //TODO: Reduce
    });
  
    // Paint timing
    await test.step('Paint timing should be acceptable', async () => {
      await Performance.evaluatePaintTiming(page);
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
