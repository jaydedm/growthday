import { SSMProvider } from '@aws-lambda-powertools/parameters/ssm';

const CACHE_10_MINUTES = 10 * 60;

const ssmProvider = new SSMProvider();

/**
 * Retrieves a parameter value from SSM and cache the value for 10 mins.
 *
 * @param {string} paramKey - The key of the parameter to retrieve from SSM.
 * @return {Promise<string>} - A promise that resolves to the parameter value.
 * @throws {Error} - Throws an error if the parameter value is not set in SSM.
 */
export async function getSSMParameter(paramKey: string): Promise<string> {
  const paramValue = await ssmProvider.get(paramKey, {
    decrypt: true,
    maxAge: CACHE_10_MINUTES
  });

  if (!paramValue) {
    throw new Error(`SSM param: ${paramKey} not set`);
  }

  return paramValue;
}
