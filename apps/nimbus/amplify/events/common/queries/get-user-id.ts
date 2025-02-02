import { appsyncClient } from '../../../functions/utils/appsync-client';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { AppsyncQuery } from '../../../functions/types/graphql-types';
import { Schema } from '../../../data/resource';

const logger = new Logger({
  serviceName: 'AppSyncClient',
  logLevel: process.env.LOG_LEVEL as LogLevel
});

export type UserExternalIdentifier = Schema['UserExternalIdentifier']['type'];

export const getUserIdByUserUuidQuery = /* GraphQL */ `
  query getUserIdByUserUuid($userUuid: String!) {
    listUserExternalIdentifierByExternalIdentifier(
      externalIdentifier: $userUuid
    ) {
      items {
        owner
        type
        externalIdentifier
      }
    }
  }
` as AppsyncQuery<
  { userUuid: string },
  {
    listUserExternalIdentifierByExternalIdentifier: {
      items: UserExternalIdentifier[];
    };
  }
>;

/**
 * Fetch a list of user IDs mapped in `UserExternalIdentifier` table.
 *
 * Note: By default, there should be just 1:1 mapping between user UUID and user ID.
 * However, the side effect of Braze email invites, handled by `brazeEmailEventHandler`
 * lambda, are multiple users for the same UUID.
 */
export async function getUserIdsByUserUuid(
  userUuid: string
): Promise<string[]> {
  logger.debug(`AppSync fetching user ID by UUID: ${userUuid}`);

  const response = await appsyncClient.graphql({
    query: getUserIdByUserUuidQuery,
    variables: { userUuid }
  });

  if (response.errors?.length) {
    throw response.errors;
  }

  const items =
    response.data?.listUserExternalIdentifierByExternalIdentifier.items;

  // If `UserExternalIdentifier` doesn't contain mapping, user ID and user UUID are the same
  let userIds = [userUuid];
  if (items?.length) {
    userIds = items.map((it) => it.owner);
    logger.info(
      `AppSync fetched user IDs ${userIds} for user UUID: ${userUuid}`
    );
  } else {
    logger.info(
      `Using user UUID as ID: ${userUuid}. Mapping not found in UserExternalIdentifier table`
    );
  }

  return userIds;
}
