import { GraphQLResult } from '@aws-amplify/api-graphql';
import { SelectionSet } from '@aws-amplify/data-schema/runtime';
import { Logger } from '@aws-lambda-powertools/logger';
import { Schema } from '../../../data/resource';
import {
  EnumProductStore,
  EnumProductSubscriptionGroup
} from '../../../strapi-data-sync/functions/sqs/strapi';
import { OverridePathToArray } from '../../../types';
import { appsyncClient } from '../../utils/appsync-client';

export const listProductByStoreGraphqlQuery = /* GraphQL */ `
  query ListProductByStoreQuery(
    $store: ProductStore = STRIPE_GROWTHDAYINC
    $limit: Int = 500
    $subscriptionGroup: ModelStringKeyConditionInput
  ) {
    listProductByStore: listProductByStoreAndSubscriptionGroup(
      store: $store
      limit: $limit
      subscriptionGroup: $subscriptionGroup
    ) {
      items {
        id
        name
        productNamespace
        store
        billingInterval
        businessUnit
        priceId
        productId
        subscriptionGroup
        entitlements {
          identifier
          revenueCatEntitlementId
        }
      }
    }
  }
`;

const productSelectionSet = [
  'id',
  'name',
  'productNamespace',
  'store',
  'billingInterval',
  'priceId',
  'productId',
  'subscriptionGroup',
  'entitlements.identifier',
  'entitlements.revenueCatEntitlementId'
] as const;

export type ProductByStore = OverridePathToArray<
  SelectionSet<Schema['Product']['type'], typeof productSelectionSet>,
  'entitlements'
>;

export async function listProductByStore(
  logger: Logger,
  {
    store: store,
    limit,
    subscriptionGroup
  }: {
    store?: EnumProductStore;
    limit?: number;
    subscriptionGroup?: EnumProductSubscriptionGroup;
  } = {}
) {
  try {
    logger.info(`Listing products:`, { store: store, limit });
    const { data, errors } = (await appsyncClient.graphql({
      query: listProductByStoreGraphqlQuery,
      variables: {
        store: store,
        limit,
        ...(subscriptionGroup
          ? { subscriptionGroup: { eq: subscriptionGroup } }
          : {})
      }
    })) as GraphQLResult<{
      listProductByStore?: { items?: ProductByStore[] };
    }>;

    if (errors?.length) {
      logger.error('GraphQL query returned errors', {
        errors
      });
      throw new Error(errors.map((error) => error.message).join(', '));
    }

    const products = data?.listProductByStore?.items ?? [];

    logger.debug('Listed products: ', {
      products
    });

    return products;
  } catch (error: any) {
    logger.error('Error occurred while listing products', {
      errorMessage: error.message,
      errorStack: error.stack
    });
    throw new Error(error.message);
  }
}
