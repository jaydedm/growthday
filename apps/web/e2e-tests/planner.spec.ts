import { test, expect } from './fixtures-auth';
import { analyzeAccessibility } from './utils/analyzeAccessibility';

test.describe('Planner 2.0', () => {

  test('should load plan page', async ({ page }) => {
    // Verify that the plan page loads successfully
    await page.goto('/plans');
    await page.waitForURL('/plans');
    await expect(page.url()).toContain('/plans');
    await expect(page.getByTestId('plan-title')).toBeDefined();
  });
  
  // Test for Creating a New Plan
  test.skip('should have "New Plan" feature accessible from the main navigation', async ({ page }) => {
    // Ensure the "New Plan" feature is accessible from the main navigation
  });

  test.skip('should allow creating a new plan with valid inputs for description, due date, and reminder date', async ({ page }) => {
    // Verify that a plan can be created with valid inputs for description, due date, and reminder date
  });

  test.skip('should allow adding actions with details to the plan and validate data is correctly saved', async ({ page }) => {
    // Test adding actions with details to the plan and validate the data is correctly saved
  });

  // Test for Adding Actions to a Plan
  test.skip('should allow adding actions with description, due date, and reminder date to a plan', async ({ page }) => {
    // Verify that actions with a description, due date, and reminder date can be added to a plan
  });

  test.skip('should allow adding subtasks to each action with necessary details', async ({ page }) => {
    // Ensure that subtasks can be added to each action with necessary details
  });

  test.skip('should allow editing, deleting, and reordering actions and subtasks', async ({ page }) => {
    // Test the ability to edit, delete, and reorder actions and subtasks
  });

  // Test for Marking Actions as Complete
  test.skip('should allow marking actions and subtasks as complete and make them visually distinct from incomplete ones', async ({ page }) => {
    // Verify that actions and subtasks can be marked as complete and check if they are visually distinct from incomplete ones
  });

  // Test for Viewing Completed Plans
  test.skip('should have a section to display all completed plans with correct details', async ({ page }) => {
    // Ensure that there is a section to display all completed plans and verify the details of completed plans including actions and subtasks are correctly displayed
  });

  // Test for Setting Reminders
  test.skip('should allow setting a reminder date for each plan, action, and subtask and receive notifications on set reminder dates', async ({ page }) => {
    // Verify that a reminder date can be set for each plan, action, and subtask, and ensure that notifications are received on the set reminder dates
  });

  // Test for Setting Due Dates
  test.skip('should allow setting and modifying due dates for each plan, action, and subtask', async ({ page }) => {
    // Verify that due dates can be set and modified for each plan, action, and subtask
  });

  test.skip('should display visual reminders or indications as the due date approaches and receive notifications or alerts if enabled', async ({ page }) => {
    // Ensure that visual reminders or indications appear as the due date approaches and that notifications or alerts are received if enabled
  });

  // Test for accessibility: WCAG 2.1 AA standards compliance
  test('should meet WCAG 2.1 A and AA standards', async ({ page }, testInfo) => {
    await page.goto('/plans');
    await page.waitForURL('/plans');

    await analyzeAccessibility(page, testInfo, 2);
  });

});
