import { QueryKey } from '@tanstack/react-query';
import { ListEntitiesQueryVariables } from '@/__generated__/API';

export type SearchEntitiesFilterInput = {
  query?: string;
};

export function searchEntitiesVariables({
  query,
}: SearchEntitiesFilterInput = {}) {
  return {
    size: 16,
    sortFields: ['createdAt'],
    sortDirections: ['DESC'],
    query
  };
}

export function searchEntitiesQueryKey(
  variablesInput: SearchEntitiesFilterInput = {}
) {
  return ['SearchEntities', searchEntitiesVariables(variablesInput)] as QueryKey;
}

export function infiniteListEntitiesQueryKey(
  variables: ListEntitiesQueryVariables = {}
) {
  return ['InfiniteListEntities', variables] as QueryKey;
}

export function listEntitiesQueryKey(
  variables: ListEntitiesQueryVariables = {}
) {
  return ['ListEntities', variables] as QueryKey;
}
