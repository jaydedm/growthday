import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';

export async function fetchWithExponentialBackoff(
  url: string,
  config?: AxiosRequestConfig
): Promise<AxiosResponse> {
  const maxRetries = 3;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const response = await axios(url, config);
      // If the response is not a 5xx error, return it immediately
      if (response.status < 500) {
        return response;
      } else {
        // 5xx error encountered, prepare to retry
        if (attempt === maxRetries - 1) {
          throw new Error(
            `Max retries reached with status code ${response.status}`
          );
        }
      }
    } catch (error: any) {
      // If axios threw an error with a response and it's a 5xx, retry.
      // Otherwise, rethrow the error.
      if (error.response && error.response.status >= 500) {
        if (attempt === maxRetries - 1) {
          throw new Error(
            `Max retries reached with status code ${error.response.status}`
          );
        }
      } else {
        // Not a 5xx error, no retries
        throw error;
      }
    }

    // Exponential backoff delay: for attempt 0, delay = 100ms; attempt 1, delay = 200ms; attempt 2, delay = 400ms
    const delay = 100 * Math.pow(2, attempt);
    await new Promise((resolve) => setTimeout(resolve, delay));
  }

  // Should never reach here, but in case:
  throw new Error(`Failed to fetch ${url} after ${maxRetries} retries`);
}
