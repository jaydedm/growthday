'use client';

import {
  listJournalsVariables,
  ListJournalsFilterInput,
  listJournalsQueryKey,
} from './query-options';
import { authStore } from '@/stores/auth-store';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { useInfiniteQuery } from '@tanstack/react-query';

export function useListJournals(filterInput: ListJournalsFilterInput = {}) {
  const isSignedIn = authStore.useTracked.isSignedIn();
  const queryKey = listJournalsQueryKey(filterInput);
  const listOptions = listJournalsVariables(filterInput);

  const graphqlClient = useGraphqlClient();

  return useInfiniteQuery({
    initialPageParam: undefined as string | undefined,
    queryKey,
    queryFn: async ({ pageParam }) => {
      const {
        data: journals,
        nextToken,
        errors,
      } = await graphqlClient.models.Journal.list({
        ...listOptions,
        nextToken: pageParam,
      });

      if (errors?.length) {
        throw errors;
      }

      return { journals, nextToken };
    },
    select: (infiniteData) =>
      infiniteData.pages.flatMap((page) => page.journals),

    getNextPageParam: (lastPage) => lastPage?.nextToken,
    enabled: isSignedIn,
  });
}
