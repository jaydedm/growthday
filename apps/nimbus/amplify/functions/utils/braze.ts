import { getParameter } from '@aws-lambda-powertools/parameters/ssm';
import axios from 'axios';

/**
 * Axios instance configured for making requests to the Braze API.
 * The base URL is set to the Braze SDK endpoint.
 */
export const brazeAxios = axios.create({
  baseURL: 'https://rest.iad-07.braze.com'
});

/**
 * Parameter Store key used to fetch the Braze API key from AWS SSM Parameter Store.
 */
const parameterStoreKey = '/amplify/nimbus/function/prod/braze-api-key';

/**
 * Cached Braze API key fetched from AWS SSM Parameter Store.
 * Initially undefined and fetched on the first request.
 */
let brazeApiKey: string | undefined;

/**
 * Axios request interceptor that attaches the Braze API key as a Bearer token
 * in the Authorization header of each outgoing request. If the API key is not
 * already cached, it fetches the key from AWS SSM Parameter Store using the
 * `getParameter` function.
 *
 * @throws {Error} Throws an error with code 'API_KEY_NOT_FOUND' if the Braze API key
 *                 cannot be retrieved from the Parameter Store.
 *
 * @param - The Axios request configuration object.
 * @returns - The modified Axios request configuration object with the Authorization header set.
 */
brazeAxios.interceptors.request.use(async (config) => {
  if (!brazeApiKey) {
    console.debug('Fetching Braze API key', { parameterStoreKey });
    brazeApiKey = await getParameter(parameterStoreKey);
    if (!brazeApiKey) {
      console.error('Braze API key not found');
      throw new Error('API_KEY_NOT_FOUND');
    }
  }
  config.headers.set('Authorization', `Bearer ${brazeApiKey}`);
  return config;
});
