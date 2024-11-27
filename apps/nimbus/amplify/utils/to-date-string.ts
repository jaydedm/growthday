/**
 * Converts the time in seconds to iso date sting
 *
 * @param input - Time in seconds
 * @returns ISO date string
 */
export function toDateString(input?: number | null) {
  return input ? new Date(input * 1000).toISOString() : null;
}
