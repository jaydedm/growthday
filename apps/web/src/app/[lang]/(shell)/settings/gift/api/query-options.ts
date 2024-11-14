import { OfferingType } from '@/__generated__/API';
import { useGraphqlClient } from '@/libs/amplify/client';
import { GraphqlClient } from '@/libs/amplify/types';
import { Schema } from '@/schema';
import {
  InfiniteData,
  useInfiniteQuery,
  UseInfiniteQueryOptions,
  UseInfiniteQueryResult
} from '@tanstack/react-query';
import { SelectionSet } from 'aws-amplify/api';

export const giftOfferingSelectionSet = [
  'readableTitle',
  'image.*',
  'products.product.readableTitle',
  'products.product.stripePriceId'
] as const;

export type GiftOffering = SelectionSet<
  Schema['Offering']['type'],
  typeof giftOfferingSelectionSet
>;

export type GiftSubscriptionOfferingsVariables = {
  limit: number;
};

export type GiftSubscriptionOfferingsPageParam = {
  nextToken: string | null | undefined;
};

export const GiftSubscriptionOfferingsQueryKey = [
  'gift-subscriptions',
  'offerings'
] as const;

export type GiftSubscriptionOfferingsResponse = {
  data: GiftOffering[];
  nextToken: GiftSubscriptionOfferingsPageParam | null | undefined;
};

export function getGiftSubscriptionOfferingsQuery(
  graphqlClient: GraphqlClient
) {
  return {
    queryKey: GiftSubscriptionOfferingsQueryKey,
    async queryFn() {
      const { errors, data, nextToken } =
        await graphqlClient.models.Offering.listOfferingByType(
          {
            type: OfferingType.GIFT
          },
          {
            limit: 1,
            selectionSet: giftOfferingSelectionSet
          }
        );

      if (errors?.length) {
        throw errors;
      }

      return data.at(0) ?? null;
    }
  };
}
