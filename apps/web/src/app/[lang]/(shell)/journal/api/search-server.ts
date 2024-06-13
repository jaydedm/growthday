'use server';

import SearchJournalsQuery from './search-journals.graphql';
import { JournalItem } from './types';
import { getServerGraphqlClient } from '@/utils/amplify-utils-server';
import { getServerQueryClient } from '@/utils/react-query-server';
import { GraphQLResult } from '@aws-amplify/api-graphql';
import compact from 'lodash-es/compact';
import {
  SearchJournalsFilterInput,
  searchJournalsQueryKey,
  searchJournalsVariables,
} from './query-options';

export async function searchJournals(
  filterInput: SearchJournalsFilterInput = {}
) {
  const queryKey = searchJournalsQueryKey(filterInput);
  const listOptions = searchJournalsVariables(filterInput);
  const graphqlClient = await getServerGraphqlClient();

  const queryClient = getServerQueryClient();

  const data = await queryClient.fetchInfiniteQuery({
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
  });

  return data.pages.flatMap((page) => page.journals);
}
