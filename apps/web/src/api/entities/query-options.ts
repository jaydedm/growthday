import {
  EntityType,
  ModelSortDirection,
  ModelStringInput
} from '@/__generated__/API';
import { QueryKey } from '@tanstack/react-query';

export type SearchEntitiesFilterInput = {
  query: string;
  pageSize?: number;
  pageStart?: number;
  enableSuggestions?: boolean;
};

export function searchEntitiesVariables({
  query,
  pageSize,
  pageStart,
  enableSuggestions
}: SearchEntitiesFilterInput) {
  return {
    query,
    pageSize: pageSize || 48,
    pageStart: pageStart || 0,
    enableSuggestions:
      enableSuggestions !== undefined ? enableSuggestions : true
  };
}

export function searchEntitiesQueryKey(
  variablesInput: SearchEntitiesFilterInput
) {
  return [
    'SearchEntities',
    searchEntitiesVariables(variablesInput)
  ] as QueryKey;
}
export type SearchAutocompleteFilterInput = {
  query: string;
  pageSize?: number;
};

export function searchAutocompleteVariables({
  query,
  pageSize
}: SearchAutocompleteFilterInput) {
  return {
    query,
    pageSize: pageSize || 3
  };
}

export function searchAutocompleteQueryKey(
  variablesInput: SearchAutocompleteFilterInput
) {
  return [
    'SearchAutocomplete',
    searchAutocompleteVariables(variablesInput)
  ] as QueryKey;
}

export type ListEntitiesFilterInput = {
  limit?: number;
  entityType: EntityType;
  publishAt?: ModelStringInput;
  sortDirection?: ModelSortDirection;
};

export function listEntitiesVariables({
  limit,
  ...rest
}: ListEntitiesFilterInput) {
  return {
    sortDirection: ModelSortDirection.DESC,
    ...rest,
    limit: limit || 48
  };
}

export function listEntitiesQueryKey(filterInput: ListEntitiesFilterInput) {
  return ['ListEntities', listEntitiesVariables(filterInput)] as QueryKey;
}

export type GetEntityFilterInput = {
  slugId: string;
};

export function getEntityVariables({ slugId }: GetEntityFilterInput) {
  return {
    slugId
  };
}

export function getEntityQueryKey(variablesInput: GetEntityFilterInput) {
  return ['GetEntity', getEntityVariables(variablesInput)] as QueryKey;
}

export type GetEntityQueryKey = ReturnType<typeof getEntityQueryKey>;
