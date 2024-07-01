'use client';

import { SearchEntityItem } from '@/api/entities/types';
import compact from 'lodash-es/compact';
import {
  searchAutocompleteVariables,
  SearchAutocompleteFilterInput,
  searchAutocompleteQueryKey,
} from './query-options';

import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { keepPreviousData, useQuery } from '@tanstack/react-query';

export function useSearchAutocomplete(
  filterInput: SearchAutocompleteFilterInput
) {
  const queryKey = searchAutocompleteQueryKey(filterInput);
  const autocompleteOptions = searchAutocompleteVariables(filterInput);
  const graphqlClient = useGraphqlClient();

  return useQuery({
    queryKey,
    queryFn: async () => {
      let { data, errors } = await graphqlClient.queries.searchEntities({
        ...autocompleteOptions,
        enableAutocomplete: true,
      });

      if (errors?.length) {
        throw errors;
      }

      return compact(
        data?.hits?.map((hit) => hit?._source)
      ) as SearchEntityItem[];
    },
    enabled: (filterInput.query?.length ?? 0) >= 3,
    placeholderData: keepPreviousData,
  });
}
