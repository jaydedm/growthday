import { GraphQLResult } from '@aws-amplify/api-graphql';
import { Logger } from '@aws-lambda-powertools/logger';
import { LogLevel } from '@aws-lambda-powertools/logger/types';
import { appsyncClient } from '../../../functions/utils/appsync-client';
import { BrazeStore } from '../types/types-braze';
import { Schema } from '../../../data/resource';
import {
  createUserSubscriptionMutation,
  createUserTransactionMutation,
  fetchProductByPriceIdQuery,
  fetchProductByProductIdAndPriceIdQuery,
  fetchProductByProductIdQuery,
  fetchUserByExternalIdentifierQuery,
  fetchUserSubscriptionQuery,
  updateUserSubscriptionMutation
} from './graphql';

export enum BillingInterval {
  MONTH = 'MONTH',
  YEAR = 'YEAR'
}

export interface NimbusEntitlements {
  identifier: string;
  revenueCatEntitlementId: string;
}

export interface NimbusProduct {
  id: string;
  billingInterval: BillingInterval;
  businessUnit: string;
  entitlements: NimbusEntitlements[];
  name: string;
  priceId: string;
  productCategory: string;
  productId: string;
  productNamespace: string;
  store: BrazeStore;
}

export interface NimbusUserSubscription {
  id: string;
  owner: string;
  product: NimbusProduct;
  purchaseDate: Date;
  renewalDate: Date;
  expirationDate: Date;
}

export type UserExternalIdentifier = Schema['UserExternalIdentifier']['type'];
export type UserSubscription = Schema['UserSubscription']['type'];
export type UserSubscriptionStatus =
  Schema['UserSubscription']['type']['status'];
export type UserTransaction = Schema['UserTransaction']['type'];
export type UserTransactionType = Schema['UserTransaction']['type']['type'];

export type CreateUserSubscriptionInput =
  Schema['UserSubscription']['createType'];

export type CreateUserTransactionInput =
  Schema['UserTransaction']['createType'];

export type UpdateUserSubscriptionInput =
  Schema['UserSubscription']['updateType'];

type ResponseUserIdByUuid = GraphQLResult<{
  listUserExternalIdentifierByExternalIdentifier: {
    items: UserExternalIdentifier[];
  };
}>;

const logger = new Logger({
  serviceName: 'NimbusClient',
  logLevel: process.env.LOG_LEVEL as LogLevel
});

/**
 * Fetches user ID by `externalIdentifier` of type `UUID` to retrieve owner.
 */
export async function fetchUserIdByUuid(
  userUuid: string
): Promise<UserExternalIdentifier> {
  logger.info(`Appsync fetching user ID by UUID: ${userUuid}`);

  let response: ResponseUserIdByUuid;

  try {
    response = (await appsyncClient.graphql({
      query: fetchUserByExternalIdentifierQuery,
      variables: { userUuid }
    })) as ResponseUserIdByUuid;
  } catch (error: any) {
    logger.error(`Error fetching user by UUID: ${userUuid}: ${error.message}`, {
      error
    });
    throw error;
  }

  if (response.errors?.length) {
    throw new Error(response.errors[0].message);
  }

  const result =
    (response?.data?.listUserExternalIdentifierByExternalIdentifier
      ?.items[0] as UserExternalIdentifier) ?? null;

  if (!result) {
    throw new Error(`User with UUID: ${userUuid} not found.`);
  }

  return result;
}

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

/**
 * Fetches user subscription including product by `subscriptionId`.
 */
export async function fetchUserSubscription(
  subscriptionId: string
): Promise<NimbusUserSubscription | null> {
  logger.info(
    `AppSync fetch UserSubscription by subscription ID ${subscriptionId}`
  );

  const response = (await appsyncClient.graphql({
    query: fetchUserSubscriptionQuery,
    variables: { subscriptionId }
  })) as GraphQLResult<{
    listUserSubscriptionBySubscriptionId: {
      items: NimbusUserSubscription[];
    };
  }>;

  logger.info('Appsync fetched UserSubscription', {
    data: JSON.stringify(response?.data, null, 2)
  });

  const result =
    (response?.data?.listUserSubscriptionBySubscriptionId
      ?.items[0] as NimbusUserSubscription) ?? null;

  return result ? result : null;
}

export async function createUserSubscription(
  input: CreateUserSubscriptionInput
): Promise<NimbusUserSubscription> {
  const response: { createUserSubscription: NimbusUserSubscription } =
    await createOrUpdateInternal(
      input,
      Operation.CREATE,
      'UserSubscription',
      createUserSubscriptionMutation
    );

  return response.createUserSubscription;
}

export async function createUserTransaction(
  input: CreateUserTransactionInput
): Promise<UserTransaction> {
  const response: {
    createUserTransaction: UserTransaction;
  } = await createOrUpdateInternal(
    input,
    Operation.CREATE,
    'UserTransaction',
    createUserTransactionMutation
  );

  return response.createUserTransaction;
}

export async function updateUserSubscription(
  input: UpdateUserSubscriptionInput
): Promise<UserSubscription> {
  const response: {
    updateUserSubscription: UserSubscription;
  } = await createOrUpdateInternal(
    input,
    Operation.UPDATE,
    'UserSubscription',
    updateUserSubscriptionMutation
  );

  return response.updateUserSubscription;
}

interface HasOwner {
  owner?: string | null;
}

enum Operation {
  CREATE = 'create',
  UPDATE = 'update'
}

export async function createOrUpdateInternal<T extends HasOwner, R>(
  input: T,
  operation: Operation,
  entityName: string,
  mutationQuery: string
): Promise<R> {
  logger.info(`AppSync ${operation} ${entityName}`, {
    input: JSON.stringify(input, null, 2)
  });

  try {
    const response: GraphQLResult<any> = await appsyncClient.graphql({
      query: mutationQuery,
      variables: input
    });

    if (response.errors?.length) {
      logger.error(`AppSync error creating ${entityName}`, {
        errors: response.errors
      });
      throw response.errors;
    }

    logger.info(
      `AppSync done ${operation} ${entityName} for user ID ${input.owner}`,
      { data: JSON.stringify(response.data, null, 2) }
    );

    return response.data;
  } catch (error) {
    logger.error(`Error while creating ${entityName}`, { error });
    throw error;
  }
}
