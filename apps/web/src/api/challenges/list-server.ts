'use server';

import { getCurrentUserServer } from '@/actions/get-current-user-server';
import {
  ChallengeProgress,
  ListChallengeItem,
  listChallengeSelectionSet
} from './types';
import { getServerGraphqlClient } from '@/libs/amplify/server';
import { getServerQueryClient } from '@/libs/react-query/server';
import compact from 'lodash-es/compact';
import {
  listChallengesQueryKey,
  ListChallengesFilterInput,
  listChallengesVariables,
  ListChallengeProgressFilterInput,
  listChallengeProgressQueryKey,
  listChallengeProgressVariables,
  getChallengeProgressQueryKey
} from './query-options';
import { EntityType } from '@/__generated__/API';
import { throwGraphqlError } from '@/utils/throw-graphql-error';

export async function listChallenges(
  filterInput: ListChallengesFilterInput = {}
) {
  const queryKey = listChallengesQueryKey(filterInput);
  const variables = listChallengesVariables(filterInput);
  const graphqlClient = await getServerGraphqlClient();
  const queryClient = getServerQueryClient();

  const data = await queryClient.fetchInfiniteQuery({
    initialPageParam: undefined as unknown as string,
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
    }
  });

  return data.pages.flatMap((page) => page.entities);
}

export async function listChallengeProgress(
  filterInput: ListChallengeProgressFilterInput = {}
) {
  const user = await getCurrentUserServer();

  if (!user) return [];

  const queryKey = listChallengeProgressQueryKey(user?.id ?? '', filterInput);
  const variables = listChallengeProgressVariables(filterInput);
  const graphqlClient = await getServerGraphqlClient();
  const queryClient = getServerQueryClient();

  const result = await queryClient.fetchInfiniteQuery({
    initialPageParam: undefined as string | undefined | null,
    queryKey,
    queryFn: async ({ pageParam }) => {
      const {
        data: progress,
        errors,
        nextToken
      } = await graphqlClient.models.ChallengeProgress.listChallengeProgressByOwnerAndEndTime(
        { owner: user.id },
        { limit: variables.limit, nextToken: pageParam, sortDirection: 'DESC' }
      );

      throwGraphqlError(errors);

      return {
        progress: compact(progress) as unknown as ChallengeProgress[],
        pageParam: nextToken
      };
    }
  });

  const data = compact(result.pages.flatMap((page) => page.progress));

  data.forEach((progress) => {
    queryClient.setQueryData(
      getChallengeProgressQueryKey(user?.id ?? '', progress.id),
      progress
    );
  });

  return data;
}
