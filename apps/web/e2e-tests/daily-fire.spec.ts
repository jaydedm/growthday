import { ex } from '@vidstack/react/types/vidstack-react.js';
import { test, expect, wait } from './fixtures-auth';

test.describe('Daily Fire', () => {
  // Test for elements on the Daily Fire and interaction
  // Temporary test to play with the player
  // TODO: Remove before PR
  test.skip('should load Daily Fire and be able to interact with player', async ({
    page,
  }) => {
    await page.goto('/');
    await page.waitForURL('/');

    await page.getByLabel('Audio Player').getByLabel('Play').click();
    await page
      .getByLabel('Audio Player')
      .getByLabel('Seek forward 15 seconds')
      .click();

    await expect(page.locator('.vds-time[data-type="current"]')).toBeDefined();
    await expect(
      page.locator('.vds-time[data-type="current"]:first-child')
    ).toContainText('0:15');

    await page
      .getByLabel('Audio Player')
      .getByLabel('Seek backward -15 seconds')
      .click();
    await expect(
      page.locator('.vds-time[data-type="current"]:first-child')
    ).toContainText('0:00');

    // Interacting with the volume and speed controls are inconsistent in automation
    await page.getByLabel('Audio Player').locator('.vds-mute-button').click();

    await page.getByLabel('Speed').click();
    await page.getByRole('menuitemradio', { name: '0.25x' }).click();
    await expect(page.getByRole('strong')).toContainText('0.25x');
    await page.getByRole('menuitemradio', { name: '0.5x' }).click();
    await expect(page.getByRole('strong')).toContainText('0.5x');
    await page.getByRole('menuitemradio', { name: '0.75x' }).click();
    await expect(page.getByRole('strong')).toContainText('0.75x');
    await page.getByRole('menuitemradio', { name: '1.25x' }).click();
    await expect(page.getByRole('strong')).toContainText('1.25x');
    await page.getByRole('menuitemradio', { name: '1.5x' }).click();
    await expect(page.getByRole('strong')).toContainText('1.5x');
    await page.getByRole('menuitemradio', { name: '1.75x' }).click();
    await expect(page.getByRole('strong')).toContainText('1.75x');
    await page.getByRole('menuitemradio', { name: '2x' }).click();
    await expect(page.getByRole('strong')).toContainText('2x');
    await page.getByRole('menuitemradio', { name: 'Normal' }).click();
    await expect(page.getByRole('strong')).toContainText('1x');
    await page.getByLabel('Speed').click();
    await page.getByLabel('Audio Player').getByLabel('Play').click();
  });

  // Test for listening to the Daily Fire
  test('should display Daily Fire prominently on the dashboard', async ({
    page,
  }) => {
    // Verify that the Daily Fire feature is prominently displayed on the user's dashboard
    await page.goto('/');
    await page.waitForURL('/');
    await page.waitForLoadState('domcontentloaded');

    //Check for presence of Daily Fire and it's elements
    await expect(
      page.locator('.MuiTypography-root > .MuiPaper-root > div').first()
    ).toBeVisible();
    await expect(page.getByLabel('Audio Player')).toBeVisible();
    await expect(page.getByLabel('Audio Player')).toContainText('Daily Fire');
    await expect(
      page.getByLabel('Audio Player').getByLabel('Play')
    ).toBeVisible();
    await expect(
      page.getByLabel('Audio Player').getByLabel('Seek backward -15 seconds')
    ).toBeVisible();
    await expect(
      page.getByLabel('Audio Player').getByLabel('Seek forward 15 seconds')
    ).toBeVisible();
    await expect(
      page.getByLabel('Audio Player').getByRole('group')
    ).toContainText('0:00');
    await expect(
      page.getByLabel('Audio Player').getByLabel('Mute')
    ).toBeVisible();
    await expect(page.getByLabel('Speed')).toBeVisible();
  });

  test.skip('should provide a new motivational audio file every day based on timezone', async ({
    page,
  }) => {
    // Check if a new motivational audio file is available every day based on the user's timezone
    // TODO: Timezones haven't been implemented yet, daily fire does not currently match the user's timezone
  });

  test.skip('should play audio when play button is clicked', async ({
    page,
  }) => {
    // Ensure the audio starts playing when the play button is clicked
    await page.goto('/');
    await page.waitForURL('/');
    await page.waitForLoadState('domcontentloaded');

    await expect(
      page.getByLabel('Audio Player').getByLabel('Play')
    ).toBeVisible();
    await expect(
      page.locator('.vds-time[data-type="current"]:first-child')
    ).toContainText('0:00');
    await page.waitForTimeout(2000); //wait for the audio to load
    await page.getByLabel('Audio Player').getByLabel('Play').click();
    await page.waitForTimeout(2000); //wait for the audio to start playing
    await expect(
      page.locator('.vds-time[data-type="current"]:first-child')
    ).not.toContainText('0:00');
  });

  test.skip('should support pause, rewind 15 seconds, and fast-forward 15 seconds', async ({
    page,
  }) => {
    // Test pause, rewind 15 seconds, and fast-forward 15 seconds functionality
    await page.goto('/');
    await page.waitForURL('/');
    await page.waitForLoadState('domcontentloaded');

    await expect(
      page.getByLabel('Audio Player').getByLabel('Play')
    ).toBeVisible();
    await expect(
      page.locator('.vds-time[data-type="current"]:first-child')
    ).toContainText('0:00');
    await page.waitForTimeout(2000); //wait for the audio to load
    await page.getByLabel('Audio Player').getByLabel('Play').click();

    await page
      .getByLabel('Audio Player')
      .getByLabel('Seek forward 15 seconds')
      .click();
    await expect(
      page.locator('.vds-time[data-type="current"]:first-child')
    ).toContainText('0:15');

    await page
      .getByLabel('Audio Player')
      .getByLabel('Seek backward -15 seconds')
      .click();
    await expect(
      page.locator('.vds-time[data-type="current"]:first-child')
    ).toContainText('0:00');
  });

  test.skip('should support adjustable playback speed', async ({ page }) => {
    // Validate the functionality of adjustable playback speed
    await page.goto('/');
    await page.waitForURL('/');
    await page.waitForLoadState('domcontentloaded');

    await expect(
      page.getByLabel('Audio Player').getByLabel('Play')
    ).toBeVisible();
    await expect(page.getByRole('strong')).toContainText('1x');

    await page.waitForTimeout(2000); //wait for load
    await page.getByLabel('Speed').click();
    await page.getByRole('menuitemradio', { name: '0.25x' }).click();
    await expect(page.getByRole('strong')).toContainText('0.25x');
    await page.getByRole('menuitemradio', { name: '0.5x' }).click();
    await expect(page.getByRole('strong')).toContainText('0.5x');
    await page.getByRole('menuitemradio', { name: '0.75x' }).click();
    await expect(page.getByRole('strong')).toContainText('0.75x');
    await page.getByRole('menuitemradio', { name: '1.25x' }).click();
    await expect(page.getByRole('strong')).toContainText('1.25x');
    await page.getByRole('menuitemradio', { name: '1.5x' }).click();
    await expect(page.getByRole('strong')).toContainText('1.5x');
    await page.getByRole('menuitemradio', { name: '1.75x' }).click();
    await expect(page.getByRole('strong')).toContainText('1.75x');
    await page.getByRole('menuitemradio', { name: '2x' }).click();
    await expect(page.getByRole('strong')).toContainText('2x');
    await page.getByRole('menuitemradio', { name: 'Normal' }).click();
    await expect(page.getByRole('strong')).toContainText('1x');
    await page.getByLabel('Speed').click();
    await page.getByLabel('Audio Player').getByLabel('Play').click();
  });

  test.skip('should support volume control and mute functionality', async ({
    page,
  }) => {
    // Test volume control and mute functionality
    //TODO: Volume control and mute functionality seem to be inconsistent in automation
  });

  test('should display progress bar with current and total time of audio', async ({
    page,
  }) => {
    // Confirm that the progress bar correctly displays the current and total time of the audio
    await page.goto('/');
    await page.waitForURL('/');
    await page.waitForLoadState('domcontentloaded');

    await expect(page.getByLabel('Audio Player')).toBeVisible();
    await expect(page.locator('.vds-slider-chapter').first()).toBeVisible();
    await expect(page.locator('.vds-time-group')).toBeVisible();
    await expect(
      page.locator('.vds-time[data-type="current"]:first-child')
    ).toContainText('0:00');
  });

  test('should display the title and subtitle of the Daily Fire', async ({
    page,
  }) => {
    // Verify that the title "Your Daily Fire" and the subtitle with the name of the day's audio are clearly visible
    await page.goto('/');
    await page.waitForURL('/');
    await page.waitForLoadState('domcontentloaded');

    const headingElement = page.locator(
      '.MuiStack-root [data-media-type="audio"] .vds-heading'
    );
    await expect(headingElement.locator('.vds-heading-title')).toBeVisible();
    await expect(headingElement.locator('.vds-heading-title')).toContainText(
      'Daily Fire'
    );
    await expect(headingElement.locator('.vds-heading-subtitle')).toBeVisible();
  });

  // Test for sharing the Daily Fire
  test.skip('should provide an accessible share feature', async ({ page }) => {
    // Check that the share feature is easily accessible while listening to the Daily Fire
    //TODO: Share feature is not currently implemented
  });

  test.skip('should allow sharing the Daily Fire through various platforms', async ({
    page,
  }) => {
    // Ensure the user can share the Daily Fire through various platforms (social media, email, etc.)
    //TODO: Share feature is not currently implemented
  });

  test.skip('should include appropriate link in shared content', async ({
    page,
  }) => {
    // Verify that the shared content includes a link to the Daily Fire page for existing members or the signup page for non-members
    //TODO: Share feature is not currently implemented
  });

  // Test for using the mini-player (web and mobile)
  // TODO: Remove flakiness by reducing the surrounding calls to navigation
  test.skip('should transition to mini-player on web when navigating away from the dashboard', async ({
    page,
  }) => {
    // For web, ensure the Daily Fire automatically transitions to a mini-player when navigating away from the dashboard
    await page.goto('/');
    await page.waitForURL('/');
    await page.waitForLoadState('domcontentloaded');

    await expect(
      page.getByLabel('Audio Player').getByLabel('Play')
    ).toBeVisible();
    await page.waitForTimeout(2000); //wait for the audio to load
    await page.getByLabel('Audio Player').getByLabel('Play').click();
    await page.waitForTimeout(2000); //wait for the audio to start playing
    await expect(
      page.locator('.vds-time[data-type="current"]:first-child')
    ).not.toContainText('0:00');

    // Navigate away from the dashboard
    await page.getByRole('link', { name: 'Journal' }).click();
    await page.waitForURL('/journal');
    await page.waitForLoadState('domcontentloaded');
    await expect(page.getByLabel('Audio Player')).toBeVisible();
    await expect(
      page.locator('.vds-time[data-type="current"]:first-child')
    ).not.toContainText('0:00');
  });

  // TODO: Remove flakiness by reducing the surrounding calls to navigation
  test.skip('should support play/pause, volume adjustment, and close functionality in mini-player', async ({
    page,
  }) => {
    // Test play/pause, volume adjustment, and close functionality in the mini-player

    await page.goto('/');
    await page.waitForURL('/');
    await page.waitForLoadState('domcontentloaded');

    await expect(
      page.getByLabel('Audio Player').getByLabel('Play')
    ).toBeVisible();
    await page.waitForTimeout(2000); //wait for the audio to load
    await page.getByLabel('Audio Player').getByLabel('Play').click();
    await page.waitForTimeout(2000); //wait for the audio to start playing
    await expect(
      page.locator('.vds-time[data-type="current"]:first-child')
    ).not.toContainText('0:00');

    // Navigate away from the dashboard
    await page.getByRole('link', { name: 'Journal' }).click();
    await page.waitForURL('/journal');
    await page.waitForLoadState('domcontentloaded');
    await expect(page.getByLabel('Audio Player')).toBeVisible();
    await page.waitForTimeout(2000); //wait for the mini-player to load
    await expect(
      page.locator('.vds-time[data-type="current"]:first-child')
    ).not.toContainText('0:00');

    //get the current time
    const currentTime = await page
      .locator('.vds-time[data-type="current"]:first-child')
      .innerText();
    await page.locator('button.vds-play-button[aria-label="Play"]').click();
    await page.waitForTimeout(2000); //wait to make sure it's not playing
    //get the current time again
    const newTime = await page
      .locator('.vds-time[data-type="current"]:first-child')
      .innerText();

    // Helper function to convert time string to seconds, possibly refactor out if used elsewhere
    const timeToSeconds = (time: string) => {
      const [minutes, seconds] = time.split(':').map(Number);
      return minutes * 60 + seconds;
    };

    const currentTimeSeconds = timeToSeconds(currentTime);
    const newTimeSeconds = timeToSeconds(newTime);

    // Check if the times are within 1 second of each other, buffer here to account for minor network/action delays
    await expect(
      Math.abs(newTimeSeconds - currentTimeSeconds)
    ).toBeLessThanOrEqual(1);

    //TODO: Volume adjustment currently seems to be inconsistent in automation
    //TODO: Close functionality is not currently implemented
  });

  test.skip('should support additional controls in mini-player on web', async ({
    page,
  }) => {
    // For web, verify additional controls like moving the mini-player and expanding back to the full player
  });

  test.skip('should ensure mini-player is draggable and doesnt interfere with navigation on web', async ({
    page,
  }) => {
    // Ensure the mini-player is draggable on the web and doesn’t interfere with website navigation
  });

  test.skip('should integrate mini-player seamlessly with apps UI on mobile', async ({
    page,
  }) => {
    // On mobile, confirm that the mini-player integrates seamlessly with the app’s UI and doesn't hinder navigation
  });

  // Future Features (Commenting and Note-Taking)
  test.skip('should support commenting on the Daily Fire', async ({ page }) => {
    // Validate the addition of a comment section, posting new comments, viewing all comments, and replying to existing ones
  });

  test.skip('should moderate appropriate content in comments', async ({
    page,
  }) => {
    // Check for moderation of appropriate content
  });

  // TODO: Remove flakiness as part of GD3-520
  test.skip('should support private, saved, and editable notes', async ({
    page,
  }) => {
    await page.goto('/');
    await page.waitForURL('/');
    await page.waitForLoadState('domcontentloaded');

    // enter note
    await page.getByRole('tab', { name: 'Notes' }).first().click();
    await page.getByLabel('editable markdown').getByRole('paragraph').click();
    await page.getByLabel('editable markdown').fill('This is a note');
    await wait(2000);

    // navigate away
    await page.goto('/learn');
    await page.waitForURL('/learn');
    await page.waitForLoadState('domcontentloaded');

    // navigate back
    await page.goto('/');
    await page.waitForURL('/');
    await page.waitForLoadState('domcontentloaded');
    await page.getByRole('tab', { name: 'Notes' }).first().click();
    // note should be visible as proof of save
    await expect(page.getByText('This is a note')).toBeVisible();
  });
});
