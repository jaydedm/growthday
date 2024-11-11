import axios from 'axios';
import { BrazeTrackRequest } from './types-braze';
import { SSMProvider } from '@aws-lambda-powertools/parameters/ssm';

const CACHE_10_MINUTES = 10 * 60;

const ssmProvider = new SSMProvider();

export async function postBrazeUserTrack(request: BrazeTrackRequest) {
  const brazeUrl = await getSSMParameter(`/shared/braze/url`);
  const brazeApiKey = await getSSMParameter(`/shared/braze/api-key`);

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

export function splitName(name: string | undefined | null) {
  if (!name) {
    return null;
  }

  const nameParts = name
    .trim()
    .split(' ')
    .map((it) => it.trim())
    .filter((it) => it !== '');

  if (nameParts.length === 1) {
    return { firstName: nameParts[0], lastName: '' };
  }

  const lastName = nameParts.pop()!;
  const firstName = nameParts.join(' ');

  return { firstName, lastName };
}

export function convertToSnakeCaseKey(key: string): string {
  // Remove `$` prefix if it exists
  const noDollarKey = key.startsWith('$') ? key.slice(1) : key;

  // Convert camel case to snake case
  return noDollarKey.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
}

/**
 * This mapping is inspired by RudderStack to Braze transformer.
 * Braze supported values: M, F, O (other), N (not applicable), P (prefer not to say), or nil (unknown).
 * @param gender
 */
export function formatGender(gender: string | null | undefined) {
  if (!gender) {
    return null;
  }

  const genderInLower = gender.toLowerCase();

  if (['w', 'f', 'woman', 'female'].includes(genderInLower)) {
    return 'F';
  }

  if (['m', 'man', 'male'].includes(genderInLower)) {
    return 'M';
  }

  if (['o', 'other'].includes(genderInLower)) {
    return 'O';
  }

  if (['n', 'not-applicable'].includes(genderInLower)) {
    return 'N';
  }

  if (['p'].includes(genderInLower)) {
    return 'P';
  }

  return null;
}
