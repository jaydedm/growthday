import { appsyncClient } from '../../../functions/utils/appsync-client';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { AppsyncQuery } from '../../../functions/types/graphql-types';

const logger = new Logger({
  serviceName: 'AppSyncClient',
  logLevel: process.env.LOG_LEVEL as LogLevel
});

export type UserExternalIdentifier = {
  externalIdentifier: string;
  type: string;
};

export const getUserUuidByUserIdQuery = /* GraphQL */ `
  query getUserUuidByUserIdQuery($owner: String!) {
    listUserExternalIdentifierByOwnerAndType(
      owner: $owner
      filter: { type: { eq: UUID } }
      limit: 1000
    ) {
      items {
        externalIdentifier
        type
      }
    }
  }
` as AppsyncQuery<
  { owner: string },
  {
    listUserExternalIdentifierByOwnerAndType: {
      items: UserExternalIdentifier[];
    };
  }
>;

export async function getUserUuidByUserId(userId: string): Promise<any> {
  logger.info(`AppSync fetching user UUID by ID: ${userId}`);

  const response = await appsyncClient.graphql({
    query: getUserUuidByUserIdQuery,
    variables: {
      owner: userId
    }
  });

  if (response.errors?.length) {
    throw response.errors;
  }

  const userUuid =
    response.data?.listUserExternalIdentifierByOwnerAndType.items[0]
      .externalIdentifier ?? null;

  logger.info(`AppSync fetched user UUID ${userUuid} for user ID: ${userId}`);

  return userUuid;
}
