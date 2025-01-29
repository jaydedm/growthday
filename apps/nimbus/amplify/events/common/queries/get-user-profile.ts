import { appsyncClient } from '../../../functions/utils/appsync-client';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { AppsyncQuery } from '../../../functions/types/graphql-types';
import { Schema } from '../../../data/resource';

const logger = new Logger({
  serviceName: 'AppSyncClient',
  logLevel: process.env.LOG_LEVEL as LogLevel
});

export type UserProfile = Schema['UserProfile']['type'];

export const getUserProfileQuery = /* GraphQL */ `
  query getUserProfileQuery($owner: String!) {
    getUserProfile(owner: $owner) {
      owner
      badges {
        chpc
        growthday
        ultra
      }
    }
  }` as AppsyncQuery<{ owner: string }, { getUserProfile: UserProfile }>;

export async function getUserProfile(userId: string): Promise<UserProfile> {
  logger.debug(`AppSync fetching user profile for user ID: ${userId}`);

  const response = await appsyncClient.graphql({
    query: getUserProfileQuery,
    variables: {
      owner: userId
    }
  });

  if (response.errors?.length) {
    throw response.errors;
  }

  const userProfile = response.data?.getUserProfile ?? null;

  logger.info(`AppSync fetched user profile for user ID: ${userId}`, {
    userProfile: JSON.stringify(response.data, null, 2)
  });

  return userProfile;
}
