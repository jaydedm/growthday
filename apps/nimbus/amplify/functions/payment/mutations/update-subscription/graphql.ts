import { GraphQLResult } from '@aws-amplify/api-graphql';
import { SelectionSet } from '@aws-amplify/data-schema/runtime';
import { Logger } from '@aws-lambda-powertools/logger';
import { Schema } from '../../../../data/resource';
import { OverridePathToArray } from '../../../../types';
import { appsyncClient } from '../../../utils/appsync-client';

const getOfferingQuery = /* GraphQL */ `
  query GetOffering($id: ID!) {
    getOffering(id: $id) {
      overrides {
        skipCreditCard
        trialDuration
        trialFrequency
      }
      products {
        items {
          product {
            priceId
            entitlements {
              identifier
            }
          }
        }
      }
    }
  }
`;

const offeringSelectionSet = [
  'overrides.skipCreditCard',
  'overrides.trialDuration',
  'overrides.trialFrequency',
  'products.product.priceId',
  'products.product.entitlements.identifier'
] as const;

export type GetOffering = OverridePathToArray<
  SelectionSet<Schema['Offering']['type'], typeof offeringSelectionSet>,
  'products.product.entitlements'
>;

export async function getOffering(logger: Logger, id: string) {
  try {
    logger.info(`Get offering:`, { id });
    const { data, errors } = (await appsyncClient.graphql({
      query: getOfferingQuery,
      variables: {
        id
      }
    })) as GraphQLResult<{
      getOffering?: GetOffering;
    }>;

    if (errors?.length) {
      logger.error('GraphQL query returned errors', {
        errors
      });
      throw new Error(errors.map((error) => error.message).join(', '));
    }

    if (data?.getOffering) {
      const offering: GetOffering = {
        ...data.getOffering,
        products: (data.getOffering.products as any).items
      };

      logger.debug('Get offering result: ', {
        offering
      });

      return offering;
    } else {
      logger.debug('No offering found: ', {
        data
      });
    }

    return null;
  } catch (error: any) {
    logger.error('Error occurred while fetching offering', {
      errorMessage: error.message,
      errorStack: error.stack
    });
    throw new Error(error.message);
  }
}
