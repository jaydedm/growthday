import { GraphQLResult } from '@aws-amplify/api-graphql';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { appsyncClient } from '../../../functions/utils/appsync-client';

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
 * Fetches product mapping by a combination of product id, price id and store.
 * Only Stripe products do have `priceId`. For all other products,
 * the `priceId` is `null` or empty.
 */
export async function fetchProduct(
  store: string,
  productId: string,
  priceId: string | null | undefined = null
): Promise<NimbusProduct> {
  const response = (await appsyncClient.graphql({
    query: priceId
      ? fetchProductByProductIdAndPriceIdQuery
      : fetchProductByProductIdQuery,
    variables: priceId ? { store, productId, priceId } : { store, productId }
  })) as GraphQLResult<{
    listProductByProductIdAndStoreAndPriceId: {
      items: NimbusProduct[];
    };
  }>;

  logger.info('Appsync Response', {
    data: JSON.stringify(response?.data, null, 2)
  });

  const result =
    (response?.data?.listProductByProductIdAndStoreAndPriceId
      ?.items[0] as NimbusProduct) ?? null;

  if (result) {
    return result;
  } else {
    throw new Error(
      `Product for ${store} productId: ${productId} priceId: ${priceId} not found.`
    );
  }
}

/**
 * Fetches product mapping by price id.
 * Only Stripe products do have `priceId`. For all other products,
 * the `priceId` is `null` or empty.
 */
export async function fetchProductByPriceId(
  priceId: string | null | undefined = null
): Promise<NimbusProduct> {
  const response = (await appsyncClient.graphql({
    query: fetchProductByPriceIdQuery,
    variables: { priceId }
  })) as GraphQLResult<{
    listProducts: {
      items: NimbusProduct[];
    };
  }>;

  logger.info('Appsync Response', {
    data: JSON.stringify(response?.data, null, 2)
  });

  const result =
    (response?.data?.listProducts?.items[0] as NimbusProduct) ?? null;

  if (result) {
    return result;
  } else {
    throw new Error(`Product for priceId: ${priceId} not found.`);
  }
}

export const fetchProductByProductIdQuery = /* GraphQL */ `
  query fetchProduct($store: ProductStore!, $productId: String!) {
    listProductByProductIdAndStoreAndPriceId(
      productId: $productId
      filter: { store: { eq: $store } }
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

export const fetchProductByProductIdAndPriceIdQuery = /* GraphQL */ `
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

export const fetchProductByPriceIdQuery = `
  query fetchProduct(
    $priceId: String
  ) {
    listProducts(
      filter: {priceId: {eq: $priceId}}
    ){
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
