import axios from 'axios';
import { BrazeTrackRequest } from './types-braze';
import { SSMProvider } from '@aws-lambda-powertools/parameters/ssm';

const CACHE_10_MINUTES = 10 * 60;

const ssmProvider = new SSMProvider();

export async function postBrazeUserTrack(request: BrazeTrackRequest) {
  const env = (process.env.ENV ?? '').toLowerCase();
  const paramKeyPrefix = `/config/growthday_${env}`;
  const brazeUrl = await getSSMParameter(`${paramKeyPrefix}/braze.url`);
  const brazeApiKey = await getSSMParameter(`${paramKeyPrefix}/braze.api.key`);

  return await axios.post(`${brazeUrl}/users/track`, request, {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${brazeApiKey}`
    }
  });
}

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
