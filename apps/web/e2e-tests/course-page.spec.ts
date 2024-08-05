import { test, expect, wait } from './fixtures-auth';

test.describe('Course Page', () => {
  // Test for accessing and viewing courses
  test('should allow intuitive navigation to the Courses section', async ({
    page
  }) => {
    // Verify that navigating to the Learn section and finding the Courses section is intuitive and straightforward
    await page.goto('/learn');
    await page.waitForURL('/learn');
    await wait(1000);
    expect(await page.getByRole('heading', { name: 'Courses' })).toBeDefined();
  });

  test.skip('should display course overview, title, description, and resources', async ({
    page
  }) => {
    // Ensure each course is accessible, providing an overview, title, description, and resources
  });

  test.skip('should organize courses into Lessons and Chapters', async ({
    page
  }) => {
    // Check that courses are properly organized into Lessons and Chapters
  });

  test.skip('should correctly display content types (video/text)', async ({
    page
  }) => {
    // Validate that content types (video/text) are correctly displayed
  });

  // Test for navigating through course content
  test.skip('should display a clear outline of Lessons and Chapters', async ({
    page
  }) => {
    // Confirm that a clear outline of Lessons and Chapters is displayed next to the video content
  });

  test.skip('should navigate to the correct content when clicking on a Lesson or Chapter', async ({
    page
  }) => {
    // Test clicking on Lesson or Chapter in the outline navigates directly to that content
  });

  test.skip('should highlight the currently active Lesson or Chapter', async ({
    page
  }) => {
    // Verify that the currently active Lesson or Chapter is highlighted or indicated in the course outline
  });

  // Test for taking notes with timestamps
  test.skip('should allow writing and saving notes specific to the current Lesson and Chapter', async ({
    page
  }) => {
    // Ensure notes can be written and saved specific to the Lesson and Chapter being viewed
    // navigate to page and enter note
    await page.goto(
      '/learn/courses/brendon-burchard-s-high-performance-habits-builder/welcome-to-brendon-burchard-s-high-performance-habits-builder'
    );
    await page.waitForURL(
      '/learn/courses/brendon-burchard-s-high-performance-habits-builder/welcome-to-brendon-burchard-s-high-performance-habits-builder'
    );
    await page.getByRole('tab', { name: 'Notes' }).click();
    await page.locator('[contenteditable]').fill('This is a note.');
    // save should happen on change
    // navigate away
    await page.goto('/');
    // navigate back and assert note was saved and loaded
    await page.goto(
      '/learn/courses/brendon-burchard-s-high-performance-habits-builder/welcome-to-brendon-burchard-s-high-performance-habits-builder'
    );
    await page.waitForURL(
      '/learn/courses/brendon-burchard-s-high-performance-habits-builder/welcome-to-brendon-burchard-s-high-performance-habits-builder'
    );
    expect(await page.getByText('This is a note')).toBeDefined();
  });

  test.skip('should automatically include a timestamp in notes taken during a video', async ({
    page
  }) => {
    // Test that notes taken during a video automatically include a timestamp
  });

  test.skip('should jump to the specific point in the video when clicking on a timestamp in notes', async ({
    page
  }) => {
    // Validate clicking on a timestamp in notes jumps to the specific point in the video
  });

  // Test for engaging with others through comments
  test.skip('should have a comment section available for each course', async ({
    page
  }) => {
    // Verify a comment section is available for each course for posting and engaging in discussions
  });

  test.skip('should allow viewing and replying to comments', async ({
    page
  }) => {
    // Check functionality for viewing and replying to comments to ensure community engagement is fostered
  });

  // Test for utilizing course resources
  test.skip('should list, clearly display, and make resources accessible', async ({
    page
  }) => {
    // Ensure that resources (articles, links, materials) are listed, clearly visible, and accessible in the app
  });

  // Test for tracking course progress
  test.skip('should show completed and remaining Lessons/Chapters in the course outline', async ({
    page
  }) => {
    // Verify that the course outline shows which lessons/chapters are completed and what remains
  });

  test.skip('should display progress indicators like bars or percentage completion accurately', async ({
    page
  }) => {
    // Test the visibility and accuracy of progress indicators like bars or percentage completion
  });

  // Test for receiving certificates of completion
  test.skip('should automatically generate a certificate of completion upon finishing all course components', async ({
    page
  }) => {
    // Confirm that upon completing all course components, a certificate of completion is automatically generated
  });

  test.skip('should allow downloading, sharing, or displaying the certificate on the users profile', async ({
    page
  }) => {
    // Test the functionality for downloading, sharing, or displaying the certificate on the user’s profile
  });
});
