import humanizeDuration, { HumanizerOptions } from 'humanize-duration';

/**
 * Formats a duration in seconds to a human-readable string.
 * For durations less than a day, it uses the format HH:MM:SS.
 * For durations of a day or more, it uses a more human-readable format (e.g., "5 days").
 *
 * @param durationInSeconds - The duration to format, in seconds.
 * @param locale - The locale to use for formatting.
 * @param inputOptions - Optional. Additional options to pass to humanizeDuration for durations of a day or more.
 *                       These options will override the default options.
 * @returns A human-readable string representing the duration.
 *
 * @example
 * ```typescript
 * formatDuration(3661, 'en'); // returns "01:01:01"
 * formatDuration(86400, 'en'); // returns "1 day"
 * formatDuration(86400 * 31, 'en'); // returns "1 month"
 * formatDuration(86400 * 45, 'en', { units: ['mo', 'w', 'd'], largest: 2 }); // returns "1 month 2 weeks"
 * ```
 */
export function formatDuration(
  durationInSeconds: number,
  locale: string,
  inputOptions?: HumanizerOptions
): string {
  const oneDay = 86400; // seconds in a day

  if (durationInSeconds < oneDay) {
    // Format as HH:MM:SS for durations less than a day
    const hours = Math.floor(durationInSeconds / 3600);
    const minutes = Math.floor((durationInSeconds % 3600) / 60);
    const seconds = Math.floor(durationInSeconds % 60);
    return [hours, minutes, seconds]
      .map((v) => v.toString().padStart(2, '0'))
      .join(':');
  } else {
    // Use humanizeDuration for durations of a day or more
    const options: HumanizerOptions = {
      delimiter: ' ',
      spacer: ' ',
      largest: 1,
      round: true,
      units: ['mo', 'w', 'd'],
      language: locale,
      ...inputOptions
    };

    return humanizeDuration(durationInSeconds * 1000, options);
  }
}
