import { GraphQLResult } from '@aws-amplify/api-graphql';
import { SelectionSet } from '@aws-amplify/data-schema/runtime';
import { Logger } from '@aws-lambda-powertools/logger';
import { Schema } from '../../../data/resource';
import { EnumProductSource } from '../../../strapi-data-sync/functions/sqs/strapi';
import { appsyncClient } from '../../utils/appsync-client';

export const listProductBySourceGraphqlQuery = /* GraphQL */ `
  query ListProductBySourceQuery(
    $source: ProductSource = STRIPE_MAIN
    $limit: Int = 500
  ) {
    listProductBySource(source: $source, limit: $limit) {
      items {
        readableTitle
        title
        source
        frequency
        stripePriceId
        stripeProductId
        productSku
        subscriptionGroup
        subscriptionGroupOrder
        entitlement {
          identifier
          revenueCatEntitlementId
        }
      }
    }
  }
`;

const productSelectionSet = [
  'readableTitle',
  'title',
  'source',
  'frequency',
  'stripePriceId',
  'stripeProductId',
  'productSku',
  'subscriptionGroup',
  'subscriptionGroupOrder',
  'entitlement.identifier',
  'entitlement.revenueCatEntitlementId'
] as const;

export type ProductBySource = SelectionSet<
  Schema['Product']['type'],
  typeof productSelectionSet
>;

export async function listProductBySource(
  logger: Logger,
  { source, limit }: { source?: EnumProductSource; limit?: number } = {}
) {
  try {
    logger.info(`Listing products:`, { source, limit });
    const { data, errors } = (await appsyncClient.graphql({
      query: listProductBySourceGraphqlQuery,
      variables: {
        source,
        limit
      }
    })) as GraphQLResult<{
      listProductBySource?: { items?: ProductBySource[] };
    }>;

    if (errors?.length) {
      logger.error('GraphQL update mutation returned errors', {
        errors
      });
      throw new Error(errors.map((error) => error.message).join(', '));
    }

    logger.debug('Listed products: ', {
      products: data
    });

    return data;
  } catch (error: any) {
    logger.error('Error occurred while listing products', {
      errorMessage: error.message,
      errorStack: error.stack
    });
    throw new Error(error.message);
  }
}
