'use client';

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

export function useSearchJournals(filterInput: ListJournalsFilterInput = {}) {
  const authStore = useAuthStore();
  const owner = authStore.useTracked.userId();
  const queryKey = listJournalsQueryKey(owner ?? '', filterInput);
  const { journalType, query, size } = listJournalsVariables(filterInput);
  const graphqlClient = useGraphqlClient();

  return useInfiniteQuery({
    initialPageParam: {} as ListJournalsPageParam,
    queryKey,
    queryFn: async ({ pageParam }) => {
      const { data, errors } = await graphqlClient.queries.searchJournals({
        size,
        from: pageParam?.from ?? 0,
        sortDirections: ['DESC'],
        sortFields: ['datetime'],
        ...(query ? { query } : {}),
        ...(journalType ? { journalType: [journalType] } : {})
      });

      throwGraphqlError(errors);

      return {
        data,
        pageParam:
          data?.length === size
            ? { from: size + (pageParam?.from ?? 0) }
            : undefined
      };
    },
    select: (infiniteData) =>
      compact(infiniteData.pages.flatMap((page) => page.data)),

    getNextPageParam: (lastPage) => lastPage.pageParam,
    enabled: Boolean(owner && (query || journalType)),
    staleTime: 10000
  });
}
