import { getSSMParameter } from '../utils/ssm-utils';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import axios from 'axios';
import { UserProfile } from '../types/types-cognito';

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
