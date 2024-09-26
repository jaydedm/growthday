import { GraphQLResult } from '@aws-amplify/api-graphql';
import {
  listLeaderboardByMonthAndHighestStreakCountAndTotalCoinsCountQuery,
  listLeaderboardByMonthAndTotalCoinsCountQuery,
  listLeaderboardByMonthAndTotalReferralsCountQuery
} from './graphql';
import { GraphqlClient } from '@/libs/amplify/types';
import type { DefaultError } from '@tanstack/query-core';
import {
  InfiniteData,
  UseSuspenseInfiniteQueryOptions
} from '@tanstack/react-query';
import compact from 'lodash-es/compact';
import {
  ListLeaderboardStreaksQueryKey,
  listLeaderboardStreaksQueryKey,
  ListLeaderboardCoinsQueryKey,
  listLeaderboardCoinsQueryKey,
  listLeaderboardReferralsQueryKey,
  ListLeaderboardReferralsQueryKey
} from './query-options';
import { ListLeaderboard } from './types';

type ListLeaderboardPage = {
  leaderboards: ListLeaderboard[];
  pageParam: string | null | undefined;
};

export function listLeaderboardStreaksQuery(
  graphqlClient: GraphqlClient,
  month: string
): UseSuspenseInfiniteQueryOptions<
  ListLeaderboardPage,
  DefaultError,
  ListLeaderboard[],
  ListLeaderboardPage,
  ListLeaderboardStreaksQueryKey,
  ListLeaderboardPage['pageParam']
> {
  const queryKey = listLeaderboardStreaksQueryKey(month);
  return {
    initialPageParam: undefined,
    queryKey,
    queryFn: async ({ pageParam }) => {
      // Since list leaderboard has more then one secondary indexes for owner field, the amplify output does not generate
      // indexes properly. Thereby, we are forced to use string graphql query document
      const { data, errors } = (await graphqlClient.graphql({
        query:
          listLeaderboardByMonthAndHighestStreakCountAndTotalCoinsCountQuery,
        variables: {
          month,
          sortDirection: 'DESC',
          limit: 10,
          nextToken: pageParam
        }
      })) as GraphQLResult<{
        listLeaderboardByMonthAndHighestStreakCountAndTotalCoinsCount: {
          items: ListLeaderboard[];
          nextToken: string | null;
        };
      }>;

      if (errors?.length) {
        throw errors;
      }

      return {
        leaderboards: compact(
          data.listLeaderboardByMonthAndHighestStreakCountAndTotalCoinsCount
            .items
        ) as unknown as ListLeaderboard[],
        pageParam:
          data.listLeaderboardByMonthAndHighestStreakCountAndTotalCoinsCount
            .nextToken
      };
    },

    select: (infiniteData: InfiniteData<ListLeaderboardPage>) =>
      compact(infiniteData.pages.flatMap((page) => page.leaderboards)),

    getNextPageParam: (lastPage: ListLeaderboardPage) => lastPage?.pageParam
  };
}

export function listLeaderboardCoinsQuery(
  graphqlClient: GraphqlClient,
  month: string
): UseSuspenseInfiniteQueryOptions<
  ListLeaderboardPage,
  DefaultError,
  ListLeaderboard[],
  ListLeaderboardPage,
  ListLeaderboardCoinsQueryKey,
  ListLeaderboardPage['pageParam']
> {
  const queryKey = listLeaderboardCoinsQueryKey(month);
  return {
    initialPageParam: undefined,
    queryKey,
    queryFn: async ({ pageParam }) => {
      // Since list leaderboard has more then one secondary indexes for owner field, the amplify output does not generate
      // indexes properly. Thereby, we are forced to use string graphql query document
      const { data, errors } = (await graphqlClient.graphql({
        query: listLeaderboardByMonthAndTotalCoinsCountQuery,
        variables: {
          month,
          sortDirection: 'DESC',
          limit: 10,
          nextToken: pageParam
        }
      })) as GraphQLResult<{
        listLeaderboardByMonthAndTotalCoinsCount: {
          items: ListLeaderboard[];
          nextToken: string | null;
        };
      }>;

      if (errors?.length) {
        throw errors;
      }

      return {
        leaderboards: compact(
          data.listLeaderboardByMonthAndTotalCoinsCount.items
        ) as unknown as ListLeaderboard[],
        pageParam: data.listLeaderboardByMonthAndTotalCoinsCount.nextToken
      };
    },

    select: (infiniteData: InfiniteData<ListLeaderboardPage>) =>
      compact(infiniteData.pages.flatMap((page) => page.leaderboards)),

    getNextPageParam: (lastPage: ListLeaderboardPage) => lastPage?.pageParam
  };
}

export function listLeaderboardReferralsQuery(
  graphqlClient: GraphqlClient,
  month: string
): UseSuspenseInfiniteQueryOptions<
  ListLeaderboardPage,
  DefaultError,
  ListLeaderboard[],
  ListLeaderboardPage,
  ListLeaderboardReferralsQueryKey,
  ListLeaderboardPage['pageParam']
> {
  const queryKey = listLeaderboardReferralsQueryKey(month);
  return {
    initialPageParam: undefined,
    queryKey,
    queryFn: async ({ pageParam }) => {
      // Since list leaderboard has more then one secondary indexes for owner field, the amplify output does not generate
      // indexes properly. Thereby, we are forced to use string graphql query document
      const { data, errors } = (await graphqlClient.graphql({
        query: listLeaderboardByMonthAndTotalReferralsCountQuery,
        variables: {
          month,
          sortDirection: 'DESC',
          limit: 10,
          nextToken: pageParam
        }
      })) as GraphQLResult<{
        listLeaderboardByMonthAndTotalReferralsCount: {
          items: ListLeaderboard[];
          nextToken: string | null;
        };
      }>;

      if (errors?.length) {
        console.error(errors);
      }

      return {
        leaderboards: compact(
          data.listLeaderboardByMonthAndTotalReferralsCount.items
        ) as unknown as ListLeaderboard[],
        pageParam: data.listLeaderboardByMonthAndTotalReferralsCount.nextToken
      };
    },

    select: (infiniteData: InfiniteData<ListLeaderboardPage>) =>
      compact(infiniteData.pages.flatMap((page) => page.leaderboards)),

    getNextPageParam: (lastPage: ListLeaderboardPage) => lastPage?.pageParam
  };
}
