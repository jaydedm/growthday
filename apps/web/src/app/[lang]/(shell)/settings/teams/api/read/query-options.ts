import { OfferingType, TeamSubscriptionState } from '@/__generated__/API';
import { GraphqlClient } from '@/libs/amplify/types';
import { Schema } from '@/schema';
import { throwGraphqlError } from '@/utils/throw-graphql-error';
import { UseSuspenseInfiniteQueryOptions } from '@tanstack/react-query';
import { SelectionSet } from 'aws-amplify/api';
import { compact } from 'lodash-es';

export const teamSelectionSet = [
  'totalSeats',
  'usedSeats',
  'id',
  'subscriptionState',
  'stripePriceId',
  'subscriptionId',
  'subscriptionItemId'
] as const;
export type Team = SelectionSet<
  Schema['Team']['type'],
  typeof teamSelectionSet
>;

export function getTeamQueryKey(owner: string) {
  return ['teams', owner, 'details'];
}

export function getTeamQuery(
  graphql: GraphqlClient,
  owner: string | null | undefined
) {
  return {
    queryKey: getTeamQueryKey(owner ?? ''),
    async queryFn() {
      const { data, errors } = await graphql.models.Team.listTeamByOwner(
        {
          owner: owner ?? ''
        },
        { selectionSet: teamSelectionSet }
      );

      throwGraphqlError(errors);

      return data.at(0);
    }
  };
}

export function getTeamOfferingQueryKey() {
  return ['teams', 'offering'];
}

export const teamOfferingSelectionSet = [
  'heading',
  'description',
  'image.*',
  'products.product.name',
  'products.product.description',
  'products.product.productNamespace',
  'products.product.priceId',
  'cta',
  'overrides.skipCreditCard',
  'overrides.trialDuration',
  'overrides.trialFrequency'
] as const;

export type TeamOffering = SelectionSet<
  Schema['Offering']['type'],
  typeof teamOfferingSelectionSet
>;

export function getTeamOfferingQuery(graphqlClient: GraphqlClient) {
  return {
    queryKey: getTeamOfferingQueryKey(),
    async queryFn() {
      const { errors, data } =
        await graphqlClient.models.Offering.listOfferingByType(
          {
            type: OfferingType.TEAM
          },
          {
            limit: 1,
            selectionSet: teamOfferingSelectionSet
          }
        );

      throwGraphqlError(errors);

      return (data.at(0) as TeamOffering) ?? null;
    }
  };
}

export const teamMemberSelectionSet = [
  'id',
  'owner',
  'email',
  'firstName',
  'lastName',
  'subscriptionState'
] as const;
export type TeamMember = SelectionSet<
  Schema['TeamMember']['type'],
  typeof teamMemberSelectionSet
> & {
  // Add additional state for optimistic updates on the client
  isProcessing?: boolean;
};

export function listTeamMembersQueryKey(owner: string) {
  return ['teams', owner, 'members'];
}

export type ListTeamMemberPage = {
  data: TeamMember[];
  nextToken: string | null | undefined;
};

export const TeamMemberPageSize = 10;

export function listTeamMembersQuery(
  graphqlClient: GraphqlClient,
  owner: string,
  teamId: string | null | undefined
): UseSuspenseInfiniteQueryOptions<
  ListTeamMemberPage,
  unknown,
  TeamMember[],
  ListTeamMemberPage,
  ReturnType<typeof listTeamMembersQueryKey>,
  string | null | undefined
> {
  return {
    initialPageParam: null,
    queryKey: listTeamMembersQueryKey(owner),
    async queryFn({ pageParam }) {
      if (!teamId) {
        return { data: [], nextToken: null };
      }
      const { errors, data, nextToken } =
        await graphqlClient.models.TeamMember.listTeamMemberByTeamIdAndFirstNameAndLastName(
          {
            teamId
          },
          {
            sortDirection: 'ASC',
            selectionSet: teamMemberSelectionSet,
            nextToken: pageParam,
            limit: TeamMemberPageSize
          }
        );

      throwGraphqlError(errors);

      return {
        data: compact(data),
        nextToken
      };
    },
    select: (infiniteData) =>
      compact(infiniteData.pages.flatMap((page) => page.data)),

    getNextPageParam: (lastPage) => lastPage.nextToken
  };
}

export type TeamProratedAmountInput =
  Schema['getStripeSubscriptionProratedAmount']['args'];

export function getTeamProratedPriceQueryKey(seatCount: number) {
  return ['teams', 'prorated-price', seatCount];
}

export function getTeamProratedPriceKey(
  graphql: GraphqlClient,
  input: TeamProratedAmountInput,
  enabled = true
) {
  return {
    queryKey: getTeamProratedPriceQueryKey(input.newQuantity),
    queryFn: async () => {
      // Hide errors
      const { data } =
        await graphql.queries.getStripeSubscriptionProratedAmount(input);

      return data;
    },
    enabled,
    keepPreviousData: false
  };
}
