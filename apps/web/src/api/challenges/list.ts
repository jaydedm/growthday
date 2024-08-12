'use client';

import { authStore } from '@/stores/auth-store';
import { useEffect } from 'react';
import {
  ChallengeProgress,
  ListChallengeItem,
  listChallengeSelectionSet
} from './types';
import compact from 'lodash-es/compact';
import {
  listChallengesQueryKey,
  ListChallengesFilterInput,
  listChallengesVariables,
  ListChallengeProgressFilterInput,
  listChallengeProgressVariables,
  listChallengeProgressQueryKey,
  getChallengeProgressQueryKey
} from './query-options';

import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';

export function useListChallenges(filterInput: ListChallengesFilterInput = {}) {
  const queryKey = listChallengesQueryKey(filterInput);
  const variables = listChallengesVariables(filterInput);
  const graphqlClient = useGraphqlClient();

  return useInfiniteQuery({
    initialPageParam: undefined as string | undefined | null,
    queryKey,
    queryFn: async ({ pageParam }) => {
      const {
        data: entities,
        errors,
        nextToken
      } = await graphqlClient.models.Entity.listEntityByEntityTypeAndPublishAt(
        {
          entityType: variables.entityType,
          publishAt: variables.publishAt as any
        },
        {
          limit: variables.limit,
          nextToken: pageParam,
          sortDirection: variables.sortDirection,
          selectionSet: listChallengeSelectionSet
        }
      );

      if (errors?.length) {
        throw errors;
      }

      return {
        entities: compact(entities) as unknown as ListChallengeItem[],
        pageParam: nextToken
      };
    },
    select: (infiniteData) =>
      compact(infiniteData.pages.flatMap((page) => page.entities)),
    getNextPageParam: (lastPage) => lastPage?.pageParam
  });
}

export function useListChallengeProgress(
  filterInput: ListChallengeProgressFilterInput = {}
) {
  const userId = authStore.useTracked.userId();
  const queryKey = listChallengeProgressQueryKey(filterInput);
  const variables = listChallengeProgressVariables(filterInput);
  const graphqlClient = useGraphqlClient();
  const queryClient = useQueryClient();

  const result = useInfiniteQuery({
    initialPageParam: undefined as string | undefined | null,
    queryKey,
    queryFn: async ({ pageParam }) => {
      const {
        data: progress,
        errors,
        nextToken
      } = await graphqlClient.models.ChallengeProgress.listChallengeProgressByOwnerAndEndTime(
        {
          endTime: variables.endTime as any,
          owner: userId!
        },
        {
          limit: variables.limit,
          nextToken: pageParam,
          sortDirection: variables.sortDirection
        }
      );

      if (errors?.length) {
        throw errors;
      }

      return {
        progress: compact(progress) as unknown as ChallengeProgress[],
        pageParam: nextToken
      };
    },
    select: (infiniteData) =>
      compact(infiniteData.pages.flatMap((page) => page.progress)),
    getNextPageParam: (lastPage) => lastPage?.pageParam,
    enabled: !!userId
  });

  useEffect(() => {
    result.data?.forEach((progress) => {
      queryClient.setQueryData(
        getChallengeProgressQueryKey(progress.id),
        progress
      );
    });
  }, [queryClient, result.data]);

  return result;
}
