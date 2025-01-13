import { AppsyncMutation } from '../../../functions/types/graphql-types';
import { appsyncClient } from '../../../functions/utils/appsync-client';
import type { Schema } from '../../../data/resource';
import type { Logger } from '@aws-lambda-powertools/logger';

export type UserSubscription = Schema['UserSubscription']['type'];
export type CreateUserSubscriptionInput =
  Schema['UserSubscription']['createType'];

export const createUserSubscriptionMutation = /* GraphQL */ `
  mutation CreateUserSubscription($input: CreateUserSubscriptionInput!) {
    createUserSubscription(input: $input) {
      createdAt
      expirationDate
      id
      owner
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
      purchaseDate
      status
      subscriptionId
      updatedAt
    }
  }
` as AppsyncMutation<
  { input: CreateUserSubscriptionInput },
  { createUserSubscription: UserSubscription }
>;

export async function createUserSubscription(
  input: CreateUserSubscriptionInput,
  logger: Logger
) {
  logger.debug('Creating user subscription', { input });

  try {
    const response = await appsyncClient.graphql({
      query: createUserSubscriptionMutation,
      variables: { input }
    });

    if (response.errors?.length) {
      logger.error('Error creating user subscription', {
        errors: response.errors
      });
      throw response.errors;
    }

    logger.info('User subscription created successfully', {
      owner: input.owner
    });
    return response.data.createUserSubscription;
  } catch (error) {
    logger.error('Exception occurred while creating user subscription', {
      error
    });
    throw error;
  }
}
