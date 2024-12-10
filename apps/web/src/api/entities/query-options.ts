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
  userEntitlements?: string[];
};

export function searchEntitiesVariables({
  query,
  pageSize,
  pageStart,
  enableSuggestions,
  userEntitlements
}: SearchEntitiesFilterInput) {
  return {
    query,
    pageSize: pageSize || 48,
    pageStart: pageStart || 0,
    enableSuggestions:
      enableSuggestions !== undefined ? enableSuggestions : true,
    userEntitlements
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
  id: string;
};

export function getEntityVariables({ id }: GetEntityFilterInput) {
  return {
    id
  };
}

export function getEntityQueryKey(variablesInput: GetEntityFilterInput) {
  return ['GetEntity', getEntityVariables(variablesInput)] as QueryKey;
}

export type GetEntityQueryKey = ReturnType<typeof getEntityQueryKey>;
