import axios from 'axios';
import { writeLog } from '../logger';
import { OneOffConfig } from '../types';

export async function grantEntitlement(
  userUuid: string,
  entitlementId: string,
  duration: 'lifetime' | { endTime: number },
  config: OneOffConfig
): Promise<void> {
  // Format the payload based on duration type
  const payload =
    typeof duration === 'string' && duration === 'lifetime'
      ? { duration: 'lifetime' }
      : { end_time_ms: (duration as { endTime: number }).endTime };

  // Customer must exist in RC before granting entitlement
  await callPost(
    `/v1/subscribers/${userUuid}/entitlements/${entitlementId}/promotional`,
    payload,
    config
  );
}

async function callPost<P, R>(
  url: string,
  payload: P,
  config: OneOffConfig
): Promise<R> {
  try {
    writeLog(`POST ${url} payload: ${JSON.stringify(payload, null, 2)}`);

    const response = await axios.post<R>(config.RC_HOST + url, payload, {
      headers: {
        Authorization: `Bearer ${config.RC_API_KEY}`
      }
    });

    const data = response.data;

    writeLog(`Fetched POST ${url} payload: ${JSON.stringify(data, null, 2)}`);

    return data;
  } catch (error: any) {
    writeLog(`Error POST ${url}: ${error.message}`);
    throw error;
  }
}
