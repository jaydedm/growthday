import { GraphQLResult } from '@aws-amplify/api-graphql';
import { SelectionSet } from '@aws-amplify/data-schema/runtime';
import { Logger } from '@aws-lambda-powertools/logger';
import { Stripe } from 'stripe';
import { Schema } from '../../../../data/resource';
import { Nullable, OverridePathToArray } from '../../../../types';
import { coerceArray } from '../../../../utils/coerce-array';
import { appsyncClient } from '../../../utils/appsync-client';
import { intervalDaysMap } from '../../../utils/stripe-api';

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

type GetOffering = OverridePathToArray<
  SelectionSet<Schema['Offering']['type'], typeof offeringSelectionSet>,
  'products.product.entitlements'
>;

export type OfferingDetails = {
  skipCreditCard: boolean;
  trialDays: number;
  entitlementId: string;
};

function findMatchingProduct(
  { offering, priceId }: { offering: GetOffering; priceId: string },
  logger: Logger
) {
  logger.debug('Finding matching product', { offering, priceId });

  const product = offering.products?.find(
    (item) => item.product?.priceId === priceId
  )?.product;

  if (!product) {
    logger.error('No matching product found', { priceId });
    throw new Error('INVALID_PRICE_ID');
  }

  logger.debug('Found matching product', { product });
  return product;
}

function calculateTrialDays(
  overrides: GetOffering['overrides'] | null | undefined,
  logger: Logger
): number {
  logger.debug('Calculating trial days', { overrides });

  if (!overrides?.trialDuration || !overrides?.trialFrequency) {
    return 0;
  }

  const interval =
    overrides.trialFrequency.toLowerCase() as Stripe.Price.Recurring.Interval;

  const multiplier = intervalDaysMap[interval];
  const days = multiplier ? overrides.trialDuration * multiplier : 0;

  logger.debug('Calculated trial days', { days, multiplier, overrides });
  return days;
}

async function getOfferingDetails(
  { offeringId, priceId }: { offeringId: string; priceId: string },
  logger: Logger
) {
  try {
    logger.info(`Get offering:`, { offeringId, priceId });
    const { data, errors } = (await appsyncClient.graphql({
      query: getOfferingQuery,
      variables: { id: offeringId }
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

      const product = findMatchingProduct({ offering, priceId }, logger);
      const trialDays = calculateTrialDays(offering.overrides, logger);
      const details: OfferingDetails = {
        skipCreditCard: offering.overrides?.skipCreditCard ?? false,
        trialDays,
        entitlementId: coerceArray(product.entitlements)?.[0]?.identifier ?? ''
      };

      logger.debug('Get offering details: ', {
        offering,
        product,
        details
      });

      return details;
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

export async function listOfferingDetails(
  {
    offeringIds,
    priceIds
  }: { offeringIds: Nullable<string>[]; priceIds: Nullable<string>[] },
  logger: Logger
) {
  const offeringDetailsMap: Record<string, OfferingDetails | null> = {};
  await Promise.all(
    offeringIds.map(async (offeringId, index) => {
      const priceId = priceIds[index];
      if (offeringId && priceId) {
        offeringDetailsMap[priceId] = await getOfferingDetails(
          { offeringId, priceId },
          logger
        );
      }
    })
  );

  logger.debug('Retrieved offerings details', {
    offeringDetailsMap
  });

  return offeringDetailsMap;
}
