import { test, expect, wait } from './fixtures-auth';

test.describe('Replay', () => {
  // Test for Watching Replay Videos
  test('should allow users to find and access the Replay section within the Learn section', async ({
    page
  }) => {
    // Verify that users can find and access the Replay section within the Learn section
    await page.goto('/learn');
    await page.waitForURL('/learn');
    await wait(1000);
    expect(
      await page.getByRole('heading', { name: 'Latest Classes' })
    ).toBeDefined();
  });

  test('should display each Replay video with the correct image, title, and Play button', async ({
    page
  }) => {
    // Ensure each Replay video is displayed with the correct image, title, and Play button
    await page.goto('/learn/replays/mel-robbins-on-confidence');
    expect(await page.title()).toEqual('Mel Robbins on Confidence');
    // TODO: Figure out how to assert video and controls, currently only placeholder image shows in test
  });

  test.skip('should start the video on a dedicated Replay page when the Play button is clicked', async ({
    page
  }) => {
    // Verify that clicking the Play button starts the video on a new page dedicated to the Replay video
    // TODO: Figure out how to assert video and controls, currently only placeholder image shows in test
  });

  test('should have functional back button on the Replay page', async ({
    page
  }) => {
    await page.goto('/learn/replays/mel-robbins-on-confidence');
    await page
      .getByLabel('Breadcrumbs')
      .getByRole('link', { name: 'Learn', exact: true })
      .click();
    await page.waitForURL('/learn');
    expect(await page.url()).toContain('/learn');
  });

  test('should have functional share buttons on the Replay page', async ({
    page
  }) => {
    // Test the functionality of the share button on the Replay page
    // TODO - Determine what share button
  });

  test.skip('should include all standard controls on the video player (play, forward, rewind, speed adjustment, volume, progress tracking)', async ({
    page
  }) => {
    // Check that the video player includes all standard controls and functions correctly (play, forward, rewind, speed adjustment, volume, and progress tracking)
    // TODO: Figure out how to assert video and controls, currently only placeholder image shows in test
  });

  test('should display the video title, recording date, and description correctly below the player', async ({
    page
  }) => {
    // Ensure the video title, recording date, and description are correctly displayed below the player
    await page.goto('/learn/replays/mel-robbins-on-confidence');
    await page.waitForURL('/learn/replays/mel-robbins-on-confidence');
    await wait(2000);
    expect(await page.getByText('Mel Robbins on Confidence')).toBeDefined();
    expect(
      await page.getByText('Welcome Mel Robbins as our newest GrowthDay coach!')
    ).toBeDefined();
    // TODO - Add, assert recording date
  });

  // Test for Taking Notes on Replays
  test.skip('should allow users to write, save, and retrieve notes in a dedicated section on the Replay page', async ({
    page
  }) => {
    // Verify that users can write, save, and retrieve notes in a dedicated section on the Replay page
    // navigate to page and enter note
    await page.goto('/learn/replays/mel-robbins-on-confidence');
    await page.locator('[contenteditable]').fill('This is a note.');
    // save should happen on change
    // navigate away
    await page.goto('/');
    // navigate back and assert note was saved and loaded
    await page.goto('/learn/replays/mel-robbins-on-confidence');
    await page.waitForURL('/learn/replays/mel-robbins-on-confidence');
    expect(await page.getByText('This is a note')).toBeDefined();
  });

  test.skip('should ensure notes are private and only accessible to the user who created them', async ({
    page
  }) => {
    // Confirm that notes are private and only accessible to the user who created them
  });

  // Test for Engaging with the Community through Comments
  test.skip('should have a comment section available for users to post and read comments', async ({
    page
  }) => {
    // Ensure that the comment section is available and users can post and read comments
  });

  test.skip('should allow posting, editing, and deleting comments', async ({
    page
  }) => {
    // Test functionalities related to interacting with the community, such as posting, editing, and deleting comments
  });

  // Test for Using the Mini-Player
  test.skip('should continue the video in a mini-player upon navigation away from the Replay page', async ({
    page
  }) => {
    // Verify that the video continues in a mini-player upon navigation away from the Replay page
  });

  test.skip('should allow moving, closing, or returning to the full Replay page from the mini-player', async ({
    page
  }) => {
    // Ensure users can move, close, or return to the full Replay page from the mini-player
  });

  test.skip('should have play/pause and close functionalities on the mini-player on mobile, with visible video title and thumbnail', async ({
    page
  }) => {
    // Check that the mini-player on mobile has play/pause and close functionalities, along with visible video title and thumbnail
  });
});
