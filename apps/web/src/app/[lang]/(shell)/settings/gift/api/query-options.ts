import { OfferingType } from '@/__generated__/API';
import { GraphqlClient } from '@/libs/amplify/types';
import { Schema } from '@/schema';
import { throwGraphqlError } from '@/utils/throw-graphql-error';
import { UseSuspenseInfiniteQueryOptions } from '@tanstack/react-query';
import { SelectionSet } from 'aws-amplify/api';
import { compact } from 'lodash-es';

export const giftOfferingSelectionSet = [
  'readableTitle',
  'image.*',
  'products.product.name',
  'products.product.description',
  'products.product.productNamespace',
  'products.product.priceId'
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

      throwGraphqlError(errors);

      return data.at(0) ?? null;
    }
  };
}

export function getListGiftRecipientQueryKey(owner: string) {
  return ['gift-subscriptions', owner, 'recipient-list'] as const;
}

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
): UseSuspenseInfiniteQueryOptions<
  ListGiftRecipientPage,
  unknown,
  GiftRecipient[],
  ListGiftRecipientPage,
  ReturnType<typeof getListGiftRecipientQueryKey>,
  string | null
> {
  return {
    initialPageParam: null,
    queryKey: getListGiftRecipientQueryKey(owner ?? ''),
    async queryFn({ pageParam }) {
      if (!owner) {
        return {
          data: [],
          nextToken: null
        };
      }

      const { data, nextToken, errors } =
        await graphqlClient.models.GiftRecipient.listGiftRecipientByBuyerIdAndCreatedAt(
          { buyerId: owner },
          { nextToken: pageParam, limit: 100 }
        );

      throwGraphqlError(errors);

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
