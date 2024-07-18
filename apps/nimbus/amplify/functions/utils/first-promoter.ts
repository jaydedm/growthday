import { getParameter } from '@aws-lambda-powertools/parameters/ssm';
import axios from 'axios';

export const firstPromoterAxios = axios.create({
  baseURL: 'https://firstpromoter.com/api/v1'
});

const parameterStoreKey = '/amplify/nimbus/function/prod/firstpromoter-api-key';

let firstPromoterApiKey: string | undefined;

firstPromoterAxios.interceptors.request.use(async (config) => {
  if (!firstPromoterApiKey) {
    console.debug('Fetching FirstPromoter API key', { parameterStoreKey });
    firstPromoterApiKey = await getParameter(parameterStoreKey);
    if (!firstPromoterApiKey) {
      console.error('FirstPromoter API key not found');
      throw new Error('API_KEY_NOT_FOUND');
    }
  }
  config.headers.set('x-api-key', firstPromoterApiKey);
  return config;
});
