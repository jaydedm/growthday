'use client';

import { authStore } from '@/stores/auth-store';
import SearchJournalsQuery from './search-journals.graphql';
import { JournalItem } from './types';
import { GraphQLResult } from '@aws-amplify/api-graphql';
import compact from 'lodash-es/compact';
import {
  searchJournalsVariables,
  SearchJournalsFilterInput,
  searchJournalsQueryKey,
} from './query-options';

import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { useInfiniteQuery } from '@tanstack/react-query';

export function useSearchJournals(filterInput: SearchJournalsFilterInput = {}) {
  const isSignedIn = authStore.useTracked.isSignedIn();
  const queryKey = searchJournalsQueryKey(filterInput);
  const listOptions = searchJournalsVariables(filterInput);
  const graphqlClient = useGraphqlClient();

  return useInfiniteQuery({
    initialPageParam: 0,
    queryKey,
    queryFn: async ({ pageParam = 0 }) => {
      // const { data: journals, errors } =
      //   await graphqlClient.queries.searchJournals({
      //     ...listOptions,
      //     from: pageParam,
      //   });
      // TODO: Switch back to searchJournals query when selectionSet with custom queries is available in aws sdk
      const { data, errors } = (await graphqlClient.graphql({
        query: SearchJournalsQuery,
        variables: {
          ...listOptions,
          from: pageParam,
        },
      })) as GraphQLResult<{ searchJournals: JournalItem[] }>;

      if (errors?.length) {
        throw errors;
      }

      return {
        journals: compact(data.searchJournals) as JournalItem[],
        pageParam: pageParam + listOptions.size,
      };
    },
    select: (infiniteData) =>
      compact(infiniteData.pages.flatMap((page) => page.journals)),

    getNextPageParam: (lastPage) =>
      (lastPage.journals ?? []).length === listOptions.size
        ? lastPage.pageParam
        : undefined,
    enabled: isSignedIn,
  });
}
