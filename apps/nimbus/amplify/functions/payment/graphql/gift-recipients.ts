import { GraphQLResult } from '@aws-amplify/api-graphql';
import { SelectionSet } from '@aws-amplify/data-schema/runtime';
import { Logger } from '@aws-lambda-powertools/logger';
import { Schema } from '../../../data/resource';
import { EnumProductStore } from '../../../strapi-data-sync/functions/sqs/strapi';
import { OverridePathToArray } from '../../../types';
import { appsyncClient } from '../../utils/appsync-client';

export const listGiftRecipientsGraphqlQuery = /* GraphQL */ `
  query ListGiftRecipientsQuery(
    $owner: String!
    $sortDirection: ModelSortDirection = DESC
  ) {
    listGiftRecipients: listGiftRecipientByOwnerAndCreatedAt(
      owner: $owner
      sortDirection: $sortDirection
    ) {
      items {
        subscriptionId
      }
    }
  }
`;

const giftRecipientSelectionSet = ['subscriptionId'] as const;

export type GiftRecipient = SelectionSet<
  Schema['GiftRecipient']['type'],
  typeof giftRecipientSelectionSet
>;

export async function listGiftRecipients(
  logger: Logger,
  { owner }: { owner: string }
) {
  try {
    logger.info(`Listing gift recipients:`, { owner });
    const { data, errors } = (await appsyncClient.graphql({
      query: listGiftRecipientsGraphqlQuery,
      variables: {
        owner
      }
    })) as GraphQLResult<{
      listGiftRecipients?: { items?: GiftRecipient[] };
    }>;

    if (errors?.length) {
      logger.error('GraphQL query returned errors', {
        errors
      });
      throw new Error(errors.map((error) => error.message).join(', '));
    }

    const recipients = data?.listGiftRecipients?.items ?? [];

    logger.debug('Listed recipients: ', {
      recipients
    });

    return recipients;
  } catch (error: any) {
    logger.error('Error occurred while listing recipients', {
      errorMessage: error.message,
      errorStack: error.stack
    });
    throw new Error(error.message);
  }
}
