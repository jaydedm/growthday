import { QueryKey } from '@tanstack/react-query';
import { EntityType } from '@/__generated__/API';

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
  enableSuggestions,
}: SearchEntitiesFilterInput) {
  return {
    query,
    pageSize: pageSize || 50,
    pageStart: pageStart || 0,
    enableSuggestions: enableSuggestions || true
  };
}

export function searchEntitiesQueryKey(variablesInput: SearchEntitiesFilterInput) {
  return [
    'SearchEntities',
    searchEntitiesVariables(variablesInput),
  ] as QueryKey;
}

export type GetEntityFilterInput = {
  slugId: string;
};

export function getEntityVariables({ slugId }: GetEntityFilterInput) {
  return {
    slugId,
  };
}

export function getEntityQueryKey(variablesInput: GetEntityFilterInput) {
  return ['GetEntity', getEntityVariables(variablesInput)] as QueryKey;
}
