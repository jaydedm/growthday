import { getSSMParameter } from '../utils/ssm-utils';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import axios from 'axios';
import { UserProfile } from '../types/types-cognito';
import { PartnerEvent, PartnerEventType } from '../types/types-partner';

const GET_USER_PROFILE_URL =
  'https://api.growthday.com/users/getUserProfileForRevenueCatWebhook/STRIPE?externalId=';

const logger = new Logger({
  serviceName: 'ApiServiceClient',
  logLevel: process.env.LOG_LEVEL as LogLevel
});

export async function getUserProfileFromApiService(
  customerId: string
): Promise<UserProfile | null> {
  try {
    const apiKey = await getSSMParameter(
      '/shared/api-service/user-profile-api-key'
    );

    const url = GET_USER_PROFILE_URL + customerId;

    logger.info(`GET: ${url}`);

    const response = await axios.get<UserProfile>(url, {
      headers: {
        'X-Api-Key': apiKey,
        'Content-Type': 'application/json'
      }
    });

    if (response.status !== 200 || !response.data) {
      logger.info(`User not found, response: ${response.status}`, {
        payload: JSON.stringify(response.data, null, 2)
      });
      return null;
    }

    const data = response.data;
    const [firstName, ...lastNameParts] = (data?.fullName || '').split(' ');

    return {
      familyName: firstName,
      givenName: lastNameParts.join(' '),
      ...data
    };
  } catch (error: any) {
    logger.error(`Error fetching user profile for user: ${customerId}`, {
      error,
      customerId
    });
    throw error;
  }
}

/**
 * Calls `business-partner/` API service endpoints `/cancel` or `/renewal`.
 */
export async function postBusinessPartner(event: PartnerEvent) {
  const { host, apiKey } = await getApiServiceParams();
  const url = `${host}${toPartnerUrl(event)}`;
  const payload = toPartnerPayload(event);

  logger.info(`POST ${url}`, { payload: JSON.stringify(payload, null, 2) });

  try {
    const response = await axios.post(url, payload, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      }
    });

    logger.info(`Api service response ${response?.status}`, response?.data);
    return response;
  } catch (error: any) {
    logger.error(
      `Error updating partner user: ${event.userUuid} subscriptionId: ${event.subscriptionId}`,
      { error }
    );
    throw error;
  }
}

function toPartnerUrl(event: PartnerEvent) {
  return `/business-partners/${event.partnerId}/users/${event.userUuid}/subscriptions/${event.subscriptionId}/${event.event.toLowerCase()}`;
}

function toPartnerPayload(event: PartnerEvent) {
  switch (event.event) {
    case PartnerEventType.CANCEL:
      return {
        subscriptionEnd: event.subscriptionEnd
      };
    case PartnerEventType.RENEW:
      return {
        subscriptionStart: event.subscriptionStart
      };
  }
}

async function getApiServiceParams(): Promise<{
  host: string;
  apiKey: string;
}> {
  return {
    host: await getSSMParameter(`/shared/api-service/host`),
    apiKey: await getSSMParameter(`/shared/api-service/api-key`)
  };
}
