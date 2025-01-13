import { appsyncClient } from '../../../functions/utils/appsync-client';
import type { Schema } from '../../../data/resource';
import type { Logger } from '@aws-lambda-powertools/logger';
import { GraphQLResult } from '@aws-amplify/api-graphql';
import { SelectionSet } from '@aws-amplify/data-schema/runtime';

export type UserSubscription = Schema['UserSubscription']['type'];

export const listUserSubscriptionBySubscriptionIdQuery = /* GraphQL */ `
  query ListUserSubscriptionBySubscriptionId(
    $subscriptionId: String!
    $limit: Int = 10
  ) {
    listUserSubscriptionBySubscriptionId(
      subscriptionId: $subscriptionId
      limit: $limit
    ) {
      items {
        createdAt
        expirationDate
        id
        owner
        productId
        purchaseDate
        status
        subscriptionId
        updatedAt
        product {
          billingInterval
          businessUnit
          createdAt
          description
          id
          name
          priceId
          productCategory
          productId
          productNamespace
          store
          subscriptionGroup
          updatedAt
        }
      }
      nextToken
    }
  }
`;

const userSubscriptionSelectionSet = [
  'id',
  'createdAt',
  'expirationDate',
  'owner',
  'productId',
  'purchaseDate',
  'status',
  'subscriptionId',
  'updatedAt',
  'product.id',
  'product.name',
  'product.billingInterval',
  'product.businessUnit',
  'product.createdAt',
  'product.description',
  'product.priceId',
  'product.productCategory',
  'product.productId',
  'product.productNamespace',
  'product.store',
  'product.subscriptionGroup',
  'product.updatedAt'
] as const;

export type SubscriptionBySubscriptionId = SelectionSet<
  Schema['UserSubscription']['type'],
  typeof userSubscriptionSelectionSet
>;

export async function listUserSubscriptionBySubscriptionId(
  logger: Logger,
  subscriptionId: string
) {
  logger.debug('Fetching user subscriptions by subscriptionId', {
    subscriptionId
  });

  try {
    const response = (await appsyncClient.graphql({
      query: listUserSubscriptionBySubscriptionIdQuery,
      variables: {
        subscriptionId
      }
    })) as GraphQLResult<{
      listUserSubscriptionBySubscriptionId?: {
        items?: SubscriptionBySubscriptionId[];
      };
    }>;

    if (response.errors?.length) {
      logger.error('Error fetching user subscriptions', {
        errors: response.errors
      });
      throw response.errors;
    }

    logger.debug('Successfully fetched user subscriptions');
    return response.data?.listUserSubscriptionBySubscriptionId?.items ?? [];
  } catch (error) {
    logger.error('Exception occurred while fetching user subscriptions', {
      error
    });
    throw error;
  }
}
