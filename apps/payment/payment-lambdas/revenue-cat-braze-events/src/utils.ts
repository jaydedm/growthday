import axios from 'axios';
import { BrazeTrackRequest } from './types-braze';

// Local URL for SSM lambda extension
const SSM_LOCAL_URL = 'http://localhost:2773/systemsmanager/parameters/get';

export async function postBrazeUserTrack(request: BrazeTrackRequest) {
  const env = (process.env.ENV ?? '').toLowerCase();
  const brazeUrl = getSSMParameter(`/config/growthday_${env}/braze.url`);
  const brazeApiKey = getSSMParameter(`/config/growthday_${env}/braze.api.key`);

  return await axios.post(`${brazeUrl}/users/track`, request, {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${brazeApiKey}`
    }
  });
}

/**
 * Get SSM parameter value by using AWS lambda extension. The extension
 * retrieves parameter values and caches them, so this method can be called
 * from every lambda invocation.
 *
 * @param {string} paramKey - The key of the parameter to retrieve.
 * @return {Promise<string>} A promise that resolves to the parameter value as a string.
 */
export async function getSSMParameter(paramKey: string): Promise<string> {
  const url = `${SSM_LOCAL_URL}?name=${encodeURIComponent(paramKey)}`;
  const response = await axios.get(url, {
    headers: { 'X-Aws-Parameters-Secrets-Token': process.env.AWS_SESSION_TOKEN }
  });
  return response.data['Parameter']['Value'];
}
