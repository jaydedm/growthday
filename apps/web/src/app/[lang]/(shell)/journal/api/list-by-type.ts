'use client';

import { authStore } from '@/stores/auth-store';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { useInfiniteQuery } from '@tanstack/react-query';
import compact from 'lodash-es/compact';
import { ListJournalsPageParam } from '../types';
import {
  ListJournalsFilterInput,
  listJournalsQueryKey,
  listJournalsVariables
} from './query-options';

export function useListJournalsByType(
  filterInput: ListJournalsFilterInput = {}
) {
  const owner = authStore.useTracked.userId();
  const queryKey = listJournalsQueryKey(filterInput);
  const { journalType, query, size } = listJournalsVariables(filterInput);
  const graphqlClient = useGraphqlClient();

  return useInfiniteQuery({
    initialPageParam: {} as ListJournalsPageParam,
    queryKey,
    queryFn: async ({ pageParam }) => {
      const { data, errors, nextToken } =
        await graphqlClient.models.Journal.listJournalByType(
          {
            journalType: journalType!
          },
          {
            nextToken: pageParam?.nextToken,
            limit: size,
            sortDirection: 'DESC'
          }
        );

      if (errors?.length) {
        throw errors;
      }

      return {
        data,
        pageParam: nextToken ? { nextToken } : undefined
      };
    },
    select: (infiniteData) =>
      compact(infiniteData.pages.flatMap((page) => page.data)),

    getNextPageParam: (lastPage) => lastPage.pageParam,
    enabled: Boolean(owner && journalType && !query)
  });
}
