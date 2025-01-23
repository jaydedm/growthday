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
import { throwGraphqlError } from '@/utils/throw-graphql-error';

type ListLeaderboardPage = {
  leaderboards: ListLeaderboard[];
  pageParam: string | null | undefined;
};

const PAGE_SIZE = 10;
const MAX_LIMIT = 100;
const MAX_NUM_OF_PAGES = Math.ceil(MAX_LIMIT / PAGE_SIZE);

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
          limit: PAGE_SIZE,
          nextToken: pageParam
        }
      })) as GraphQLResult<{
        listLeaderboardByMonthAndHighestStreakCountAndTotalCoinsCount?: {
          items: ListLeaderboard[];
          nextToken: string | null;
        };
      }>;

      throwGraphqlError(errors);

      const result =
        data.listLeaderboardByMonthAndHighestStreakCountAndTotalCoinsCount;

      return {
        leaderboards: compact(result?.items) as unknown as ListLeaderboard[],
        pageParam: result?.nextToken
      };
    },

    select: (infiniteData) =>
      compact(infiniteData.pages.flatMap((page) => page.leaderboards)),

    getNextPageParam: (lastPage, allPages) =>
      allPages.length < MAX_NUM_OF_PAGES ? lastPage?.pageParam : undefined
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
          limit: PAGE_SIZE,
          nextToken: pageParam
        }
      })) as GraphQLResult<{
        listLeaderboardByMonthAndTotalCoinsCount?: {
          items: ListLeaderboard[];
          nextToken: string | null;
        };
      }>;

      throwGraphqlError(errors);

      const result = data.listLeaderboardByMonthAndTotalCoinsCount;

      return {
        leaderboards: compact(result?.items) as unknown as ListLeaderboard[],
        pageParam: result?.nextToken
      };
    },

    select: (infiniteData) =>
      compact(infiniteData.pages.flatMap((page) => page.leaderboards)),

    getNextPageParam: (lastPage, allPages) =>
      allPages.length < MAX_NUM_OF_PAGES ? lastPage?.pageParam : undefined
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
          limit: PAGE_SIZE,
          nextToken: pageParam
        }
      })) as GraphQLResult<{
        listLeaderboardByMonthAndTotalReferralsCount?: {
          items: ListLeaderboard[];
          nextToken: string | null;
        };
      }>;

      if (errors?.length) {
        console.error(errors);
      }

      const result = data.listLeaderboardByMonthAndTotalReferralsCount;

      return {
        leaderboards: compact(result?.items) as unknown as ListLeaderboard[],
        pageParam: result?.nextToken
      };
    },

    select: (infiniteData) =>
      compact(infiniteData.pages.flatMap((page) => page.leaderboards)),

    getNextPageParam: (lastPage, allPages) =>
      allPages.length < MAX_NUM_OF_PAGES ? lastPage?.pageParam : undefined
  };
}
