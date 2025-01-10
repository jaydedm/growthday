import axios from 'axios';
import { getSSMParameter } from '../utils/ssm-utils';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { UserProfile } from '../types/types-cognito';
import { PartnerUserProfile } from '../types/types-partner';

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

  const attributes = new Map<string, { value: string }>();

  if (userProfile.fullName) {
    attributes.set('$displayName', { value: userProfile.fullName });
  } else if (userProfile.givenName && userProfile.familyName) {
    attributes.set('$displayName', {
      value: `${userProfile.givenName} ${userProfile.familyName}`
    });
  }
  if (userProfile.email) {
    attributes.set('$email', { value: userProfile.email });
  }
  if (userProfile.phoneNumber) {
    attributes.set('$phoneNumber', { value: userProfile.phoneNumber });
  }

  if (attributes.size === 0) {
    logger.info('No attributes to update in RevenueCat');
  }

  await callPost(url, {
    attributes: Object.fromEntries(attributes)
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
    logger.info(`POST ${url}`, {
      payload: JSON.stringify(payload, null, 2)
    });

    const response = await axios.post<R>(rcParams.host + url, payload, {
      headers: {
        Authorization: `Bearer ${rcParams.apiKey}`
      }
    });

    const data = response.data;

    logger.info(`Fetched POST ${url}`, {
      payload: JSON.stringify(data, null, 2)
    });

    return data;
  } catch (error: any) {
    logger.error(`Error POST ${url}: ${error.message}`, error);
    throw error;
  }
}

async function callGet<R>(url: string): Promise<R> {
  const rcParams = await getRcParams();
  try {
    logger.info(`GET ${url}`);

    const response = await axios.get<R>(rcParams.host + url, {
      headers: {
        Authorization: `Bearer ${rcParams.apiKey}`
      }
    });

    const data = response.data;

    logger.info(`Fetched GET ${url}`, {
      payload: JSON.stringify(data, null, 2)
    });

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
