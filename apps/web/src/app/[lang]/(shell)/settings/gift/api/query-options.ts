import { OfferingType } from '@/__generated__/API';
import { GraphqlClient } from '@/libs/amplify/types';
import { Schema } from '@/schema';
import { UseInfiniteQueryOptions } from '@tanstack/react-query';
import { SelectionSet } from 'aws-amplify/api';
import { compact } from 'lodash-es';
import { giftSubscriptionSchema } from '../../../../../../../../nimbus/amplify/data/schema/gift-subscriptions';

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

export const ListGiftRecipientQueryKey = [
  'gift-subscriptions',
  'recipient-list'
] as const;

export const giftRecipientSelectionSet = [
  'id',
  'firstName',
  'lastName',
  'email',
  'stripePriceId',
  'subscriptionId'
] as const;

export type GiftRecipient = SelectionSet<
  Schema['GiftRecipient']['type'],
  typeof giftRecipientSelectionSet
>;

export type ListGiftRecipientPage = {
  data: GiftRecipient[];
  nextToken: string | null | undefined;
};

export function listGiftRecipientsQuery(
  graphqlClient: GraphqlClient,
  owner: string | null | undefined
): UseInfiniteQueryOptions<
  ListGiftRecipientPage,
  unknown,
  GiftRecipient[],
  ListGiftRecipientPage,
  typeof ListGiftRecipientQueryKey,
  string | null
> {
  return {
    initialPageParam: null,
    queryKey: ListGiftRecipientQueryKey,
    async queryFn({ pageParam }) {
      if (!owner) {
        return {
          data: [],
          nextToken: null
        };
      }

      const { data, nextToken, errors } =
        await graphqlClient.models.GiftRecipient.listGiftRecipientByOwnerAndCreatedAt(
          { owner },
          { nextToken: pageParam, limit: 10 }
        );

      if (errors?.length) {
        throw errors;
      }

      return {
        data: compact(data),
        nextToken
      };
    },
    getNextPageParam(lastResult) {
      return lastResult.nextToken;
    },
    select: (infiniteData) => infiniteData.pages.flatMap((page) => page.data)
  };
}
