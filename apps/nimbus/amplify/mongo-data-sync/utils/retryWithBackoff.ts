import { Logger } from '@aws-lambda-powertools/logger';

const MAX_RETRIES = 5;
const BACKOFF_FACTOR = 1000; // milliseconds

export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  logger: Logger
): Promise<T> {
  let attempt = 0;
  while (attempt < MAX_RETRIES) {
    try {
      return await fn();
    } catch (error: any) {
      if (
        error.name === 'TooManyRequestsException' &&
        attempt < MAX_RETRIES - 1
      ) {
        const backoffTime = BACKOFF_FACTOR * Math.pow(2, attempt);
        logger.warn(
          `Retrying due to TooManyRequestsException. Attempt: ${attempt + 1}, Backoff time: ${backoffTime}ms`
        );
        await new Promise((resolve) => setTimeout(resolve, backoffTime));
        attempt++;
      } else {
        throw error;
      }
    }
  }
  throw new Error('Max retries reached');
}
