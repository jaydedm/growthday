import type { Logger } from '@aws-lambda-powertools/logger';
import { Schema } from '../../../data/resource';
import { AppsyncMutation } from '../../../functions/types/graphql-types';
import { appsyncClient } from '../../../functions/utils/appsync-client';

export type UserTransaction = Schema['UserTransaction']['type'];
export type CreateUserTransactionInput =
  Schema['UserTransaction']['createType'];

export const createUserTransactionMutation = /* GraphQL */ `
  mutation CreateUserTransaction($input: CreateUserTransactionInput!) {
    createUserTransaction(input: $input) {
      createdAt
      currency
      id
      owner
      price
      product {
        billingInterval
        businessUnit
        createdAt
        description
        entitlements {
          identifier
          revenueCatEntitlementId
        }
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
      productId
      store
      transactionDate
      updatedAt
      userSubscriptionId
    }
  }
` as AppsyncMutation<
  { input: CreateUserTransactionInput },
  { createUserTransaction: UserTransaction }
>;

export async function createUserTransaction(
  input: CreateUserTransactionInput,
  logger: Logger
) {
  logger.debug('Creating user transaction', { input });

  try {
    const response = await appsyncClient.graphql({
      query: createUserTransactionMutation,
      variables: { input }
    });

    if (response.errors?.length) {
      logger.error('Error creating user transaction', {
        errors: response.errors
      });
      throw response.errors;
    }

    logger.info('User transaction created successfully', {
      owner: input.owner
    });
    return response.data.createUserTransaction;
  } catch (error) {
    logger.error('Exception occurred while creating user transaction', {
      error
    });
    throw error;
  }
}
