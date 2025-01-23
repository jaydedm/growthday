'use client';

import { useAuthStore } from '@/stores/auth-store-provider';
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

import { useGraphqlClient } from '@/libs/amplify/client';
import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import { EntityType } from '@/__generated__/API';
import { throwGraphqlError } from '@/utils/throw-graphql-error';

export function useListChallenges(filterInput: ListChallengesFilterInput = {}) {
  const authStore = useAuthStore();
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
          entityType: variables.entityType as EntityType,
          publishAt: variables.publishAt as any
        },
        {
          limit: variables.limit,
          nextToken: pageParam,
          sortDirection: variables.sortDirection,
          selectionSet: listChallengeSelectionSet
        }
      );

      throwGraphqlError(errors);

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
  const authStore = useAuthStore();
  const userId = authStore.useTracked.userId();
  const queryKey = listChallengeProgressQueryKey(userId ?? '', filterInput);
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
        { owner: userId! },
        { limit: variables.limit, nextToken: pageParam, sortDirection: 'DESC' }
      );

      throwGraphqlError(errors);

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
        getChallengeProgressQueryKey(userId ?? '', progress.id),
        progress
      );
    });
  }, [userId, queryClient, result.data]);

  return result;
}
