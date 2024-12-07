import { GraphQLResult } from '@aws-amplify/api-graphql';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { appsyncClient } from './appsync-client';

export interface NimbusEntitlements {
  identifier: string;
  revenueCatEntitlementId: string;
}

export interface NimbusProduct {
  billingInterval: string;
  businessUnit: string;
  entitlements: NimbusEntitlements[];
  name: string;
  priceId: string;
  productCategory: string;
  productId: string;
  productNamespace: string;
  store: string;
}

const logger = new Logger({
  serviceName: 'NimbusClient',
  logLevel: process.env.LOG_LEVEL as LogLevel
});

/**
 * Fetches product mapping by its ID using the provided AppSync client.
 */
export async function fetchProduct(
  store: string,
  productId: string,
  priceId: string | null | undefined = null
): Promise<NimbusProduct> {
  const response = (await appsyncClient.graphql({
    query: fetchProductQuery,
    variables: { store, productId, priceId }
  })) as GraphQLResult<{
    listProductByProductIdAndSourceAndPriceId: {
      items: NimbusProduct[];
    };
  }>;

  logger.info('Appsync Response: ', { response });

  const result =
    (response?.data?.listProductByProductIdAndSourceAndPriceId
      ?.items[0] as NimbusProduct) ?? null;

  if (result) {
    return result;
  } else {
    throw new Error(
      `Product for ${store} productId: ${productId} priceId: ${priceId} not found.`
    );
  }
}

export const fetchProductQuery = /* GraphQL */ `
  query fetchProduct(
    $store: ProductStore!
    $productId: String!
    $priceId: String
  ) {
    listProductByProductIdAndStoreAndPriceId(
      productId: $productId
      filter: { store: { eq: $store }, priceId: { eq: $priceId } }
      limit: 1000
    ) {
      items {
        id
        billingInterval
        businessUnit
        entitlements {
          identifier
          revenueCatEntitlementId
        }
        name
        priceId
        productCategory
        productId
        productNamespace
        store
      }
    }
  }
`;
