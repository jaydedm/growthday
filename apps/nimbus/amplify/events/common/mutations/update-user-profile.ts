import { appsyncClient } from '../../../functions/utils/appsync-client';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { Schema } from '../../../data/resource';
import { GraphQLResult } from '@aws-amplify/api-graphql';

const logger = new Logger({
  serviceName: 'AppSyncClient',
  logLevel: process.env.LOG_LEVEL as LogLevel
});

export const updateUserProfileBadgesMutation = /* GraphQL */ `
  mutation updateUserProfile($input: UpdateUserProfileInput!) {
    updateUserProfile(input: $input) {
      owner
      badges {
        chpc
        growthday
        ultra
      }
    }
  }
`;

export async function updateUserProfile(
  input: Schema['UserProfile']['updateType']
) {
  logger.debug('Updating user profile', { input });

  const response = (await appsyncClient.graphql({
    query: updateUserProfileBadgesMutation,
    variables: { input }
  })) as GraphQLResult<{
    updateUserProfile?: { owner: string };
  }>;

  if (response?.errors?.length) {
    logger.error('Error updating user profile', {
      errors: response.errors
    });
    throw response.errors;
  }

  const userProfileBadges = response.data?.updateUserProfile;

  logger.info('Updated user profile badges', {
    userProfile: JSON.stringify(userProfileBadges)
  });

  return userProfileBadges;
}
