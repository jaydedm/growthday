import { GraphQLResult } from '@aws-amplify/api-graphql';
import { listLeaderboardByMonthAndTotalCoinsCountQuery } from './graphql';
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
  listLeaderboardCoinsQueryKey
} from './query-options';
import { ListLeaderboard, listLeaderboardSelectionSet } from './types';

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
      const { data, errors, nextToken } =
        await graphqlClient.models.Leaderboard.listLeaderboardByMonthAndHighestStreakCountAndTotalCoinsCount(
          { month },
          {
            selectionSet: listLeaderboardSelectionSet,
            sortDirection: 'DESC',
            limit: 20,
            nextToken: pageParam
          }
        );
      if (errors?.length) {
        throw errors;
      }

      return {
        leaderboards: compact(data) as unknown as ListLeaderboard[],
        pageParam: nextToken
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
      // Since list leaderboard has two secondary indexes for owner field, the amplify output does not generate
      // the second query. Thereby, we are forced to use string graphql query document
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
