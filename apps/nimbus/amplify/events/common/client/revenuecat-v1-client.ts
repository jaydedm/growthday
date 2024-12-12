import axios from 'axios';
import { getSSMParameter } from '../utils/ssm-utils';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { UserProfile } from '../types/types-cognito';

interface RcParams {
  host: string;
  apiKey: string;
  projectId: string;
}

const logger = new Logger({
  serviceName: 'RevenueCatClient',
  logLevel: process.env.LOG_LEVEL as LogLevel
});

/**
 * Updates customer attributes.
 */
export async function updateCustomerAttributes(
  userProfile: UserProfile
): Promise<void> {
  const url = `/v1/subscribers/${userProfile.uuid}/attributes`;
  await callPost(url, {
    attributes: {
      $displayName: { value: userProfile.fullName },
      $email: { value: userProfile.email },
      $phoneNumber: { value: userProfile.phoneNumber }
    }
  });
}

/**
 * Grants entitlement with store: PROMOTIONAL.
 *
 * Note: Granting an entitlement is not processed as custom or purchase
 * event in Braze.
 */
export async function grantEntitlement(
  userUuid: string,
  entitlementId: string,
  duration: 'lifetime' | { endTime: number }
): Promise<void> {
  // Create a customer if the customer doesn't exist in RC
  await callGet(`/v1/subscribers/${userUuid}`);

  // Format the payload based on duration type
  const payload =
    typeof duration === 'string' && duration === 'lifetime'
      ? { duration: 'lifetime' }
      : { end_time_ms: (duration as { endTime: number }).endTime };

  // Customer must exist in RC before granting entitlement
  await callPost(
    `/v1/subscribers/${userUuid}/entitlements/${entitlementId}/promotional`,
    payload
  );
}

async function callPost<P, R>(url: string, payload: P): Promise<R> {
  const rcParams = await getRcParams();
  try {
    const response = await axios.post<R>(rcParams.host + url, payload, {
      headers: {
        Authorization: `Bearer ${rcParams.apiKey}`
      }
    });

    const data = response.data;

    logger.info(`Fetched ${data} for path: ${url}`, { data });

    return data;
  } catch (error: any) {
    logger.error(`Error POST ${url}: ${error.message}`, error);
    throw error;
  }
}

async function callGet<R>(url: string): Promise<R> {
  const rcParams = await getRcParams();
  try {
    const response = await axios.get<R>(rcParams.host + url, {
      headers: {
        Authorization: `Bearer ${rcParams.apiKey}`
      }
    });

    const data = response.data;

    logger.info(`Fetched ${data} for path: ${url}`, { data });

    return data;
  } catch (error: any) {
    logger.error(`Error GET ${url}: ${error.message}`, error);
    throw error;
  }
}

async function getRcParams(): Promise<RcParams> {
  return {
    host: await getSSMParameter(`/shared/revenuecat/host`),
    apiKey: await getSSMParameter(`/shared/revenuecat/v1-api-key`),
    projectId: await getSSMParameter(`/shared/revenuecat/project-id`)
  };
}
