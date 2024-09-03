'use client';

import { SearchEntityItem } from '@/api/entities/types';
import compact from 'lodash-es/compact';
import {
  SearchAutocompleteFilterInput,
  searchAutocompleteQueryKey,
  searchAutocompleteVariables
} from './query-options';

import { useGraphqlClient } from '@/libs/amplify/client';
import { keepPreviousData, QueryKey, useQuery } from '@tanstack/react-query';

/**
 * Custom hook to fetch and cache search autocomplete results.
 *
 * This hook takes a filter input and performs a GraphQL query to retrieve
 * search autocomplete results.
 *
 * @param filterInput - The input object containing search parameters used for filtering autocomplete results.
 * @returns An array of `SearchEntityItem` objects.
 */
export function useSearchAutocomplete(
  filterInput: SearchAutocompleteFilterInput
) {
  const queryKey: QueryKey = searchAutocompleteQueryKey(filterInput);
  const autocompleteOptions = searchAutocompleteVariables(filterInput);
  const graphqlClient = useGraphqlClient();
  const enabled = (filterInput.query?.length ?? 0) >= 3;

  return useQuery<SearchEntityItem[]>({
    queryKey,
    queryFn: async () => {
      if (enabled) {
        const { data, errors } = await graphqlClient.queries.searchEntities({
          ...autocompleteOptions,
          enableAutocomplete: true
        });

        if (errors?.length) {
          throw new Error(errors.map((err) => err.message).join(', '));
        }

        return compact(
          data?.hits?.map((hit) => hit?._source)
        ) as SearchEntityItem[];
      } else {
        return [];
      }
    },
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: false
  });
}
