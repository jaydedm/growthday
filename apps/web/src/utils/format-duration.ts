import dayjs from 'dayjs';
import humanizeDuration, { HumanizerOptions } from 'humanize-duration';

export type DurationFormat = 'HH:mm:ss' | 'human';

/**
 * Formats duration to a human-readable.
 * - 'HH:mm:ss': formats as hours:minutes:seconds (e.g., "01:01:01")
 * - 'human': formats in a human-readable way (e.g., "1 hour")
 *
 * @param durationInSeconds - The duration to format, in seconds.
 * @param locale - The locale to use for formatting.
 * @param format - Optional. The format to use for durations less than a day.
 *                Default is 'HH:mm:ss'.
 * @param inputOptions - Optional. humanizeDuration options.
 * @returns A human-readable duration.
 *
 * @example
 * ```typescript
 * // Time format
 * formatDuration(3661, 'en'); // returns "01:01:01"
 * formatDuration(3661, 'en', 'HH:mm:ss'); // returns "01:01:01"
 *
 * // Human readable format
 * formatDuration(3661, 'en', 'human'); // returns "1 hour"
 *
 * // Longer durations
 * formatDuration(86400, 'en'); // returns "1 day"
 * formatDuration(86400 * 31, 'en'); // returns "1 month"
 * ```
 */
export function formatDuration(
  durationInSeconds: number,
  locale: string,
  format: DurationFormat = 'HH:mm:ss',
  inputOptions?: HumanizerOptions
): string {
  const oneDay = 86400; // seconds in a day
  durationInSeconds = Math.abs(durationInSeconds);

  if (durationInSeconds < oneDay && format === 'HH:mm:ss') {
    const hours = Math.floor(durationInSeconds / 3600);
    const minutes = Math.floor((durationInSeconds % 3600) / 60);
    const seconds = Math.floor(durationInSeconds % 60);
    return [hours, minutes, seconds]
      .map((v) => v.toString().padStart(2, '0'))
      .join(':');
  }

  const durationOptions: HumanizerOptions = {
    delimiter: ' ',
    spacer: ' ',
    language: locale,
    largest: 1,
    maxDecimalPoints: 0,
    units: ['y', 'mo', 'd', 'h', 'm', 's'],
    ...inputOptions
  };

  return humanizeDuration(durationInSeconds * 1000, durationOptions);
}

/**
 * Calculates the appropriate interval for the next update based on a duration.
 * - For durations >= 1 day: Updates at the start of the next day
 * - For durations with hours: Updates every hour
 * - For durations with minutes: Updates every minute
 * - For durations with only seconds: Updates every second
 *
 * @param duration - The duration in seconds to calculate the next update interval.
 * @returns The number of milliseconds until the next update should occur.
 *
 * @example
 * ```typescript
 * // Duration >= 1 day
 * calculateNextUpdate(86400); // Returns milliseconds until midnight
 *
 * // Duration with hours
 * calculateNextUpdate(3600); // Returns 3600000 (1 hour)
 *
 * // Duration with minutes
 * calculateNextUpdate(120); // Returns 60000 (1 minute)
 *
 * // Duration with only seconds
 * calculateNextUpdate(45); // Returns 1000 (1 second)
 *
 * // Zero or negative duration
 * calculateNextUpdate(0); // Returns 1000 (1 second)
 * ```
 */
export function calculateNextUpdate(duration: number): number {
  // Convert number input to Duration if needed
  const dayjsDuration = dayjs.duration(duration, 'seconds');

  // Handle zero or negative duration
  if (dayjsDuration.asSeconds() <= 0) {
    return 1000;
  }

  // For durations >= 1 day, update at the start of next day
  if (dayjsDuration.asDays() >= 1) {
    const now = dayjs();
    return now.endOf('day').diff(now);
  }

  // For smaller durations, determine the most significant unit
  const seconds = dayjsDuration.seconds();
  const minutes = dayjsDuration.minutes();
  const hours = dayjsDuration.hours();

  if (hours > 0) {
    return 60 * 60 * 1000; // Update every hour
  }

  if (minutes > 0) {
    return 60 * 1000; // Update every minute
  }

  return 1000; // Update every second
}
