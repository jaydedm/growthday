'use client';

import { listJournalByOwnerAndParentId } from '@/__generated__/queries';
import { useAuthStore } from '@/stores/auth-store-provider';
import { useGraphqlClient } from '@/libs/amplify/client';
import { useInfiniteQuery } from '@tanstack/react-query';
import compact from 'lodash-es/compact';
import { ListJournalsPageParam } from '../types';
import {
  ListJournalsFilterInput,
  listJournalsQueryKey,
  listJournalsVariables
} from './query-options';
import { throwGraphqlError } from '@/utils/throw-graphql-error';

export function useListJournals(
  filterInput: Omit<ListJournalsFilterInput, 'parentId'> = {}
) {
  const authStore = useAuthStore();
  const owner = authStore.useTracked.userId();
  const queryKey = listJournalsQueryKey(owner ?? '', filterInput);
  const { journalType, query, size } = listJournalsVariables(filterInput);
  const graphqlClient = useGraphqlClient();

  return useInfiniteQuery({
    initialPageParam: {} as ListJournalsPageParam,
    queryKey,
    queryFn: async ({ pageParam }) => {
      const { data, errors, nextToken } =
        await graphqlClient.models.Journal.listJournalByOwner(
          {
            owner: owner!
          },
          {
            nextToken: pageParam?.nextToken,
            limit: size,
            sortDirection: 'DESC'
          }
        );

      throwGraphqlError(errors);

      return {
        data,
        pageParam: nextToken ? { nextToken } : undefined
      };
    },
    select: (infiniteData) =>
      compact(infiniteData.pages.flatMap((page) => page.data)),

    getNextPageParam: (lastPage) => lastPage.pageParam,
    enabled: Boolean(owner && !journalType && !query)
  });
}

export function useListJournalsByParentId(
  filterInput: Omit<ListJournalsFilterInput, 'parentId'> &
    Required<Pick<ListJournalsFilterInput, 'parentId'>>,
  enabled?: boolean
) {
  const authStore = useAuthStore();
  const owner = authStore.useTracked.userId() ?? '';
  const queryKey = listJournalsQueryKey(owner, filterInput);
  const { size } = listJournalsVariables(filterInput);
  const graphqlClient = useGraphqlClient();

  return useInfiniteQuery({
    initialPageParam: {} as ListJournalsPageParam,
    queryKey,
    queryFn: async ({ pageParam }) => {
      const { data, errors } = await graphqlClient.graphql({
        query: listJournalByOwnerAndParentId,
        variables: {
          owner,
          parentId: { eq: filterInput.parentId },
          nextToken: pageParam?.nextToken,
          limit: size
        }
      });

      throwGraphqlError(errors);

      const { items, nextToken } = data?.listJournalByOwnerAndParentId ?? {};

      return {
        data: items ?? [],
        pageParam: nextToken ? { nextToken } : undefined
      };
    },
    select: (infiniteData) =>
      compact(infiniteData.pages.flatMap((page) => page.data)),

    getNextPageParam: (lastPage) => lastPage.pageParam,
    enabled: Boolean(owner && filterInput.parentId) && enabled
  });
}
