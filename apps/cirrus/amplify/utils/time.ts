import { Logger } from '@aws-lambda-powertools/logger';

const logger = new Logger({
  serviceName: 'TimeUtils',
  logLevel: 'INFO'
});

/**
 * Converts a time string in ISO format to a Unix timestamp.
 *
 * @param {string} timeInIso - The time string in ISO format.
 *
 * @return {number} The Unix timestamp representing the given time string.
 */
export function toTimestamp(
  timeInIso: string | null | undefined
): number | null {
  if (!timeInIso) {
    return null;
  }
  const timestamp = new Date(timeInIso).getTime();
  if (!timestamp) {
    logger.error(`Time string ${timeInIso} is in invalid format`);
    return null;
  }
  return timestamp;
}
