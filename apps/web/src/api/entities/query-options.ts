import { QueryKey } from '@tanstack/react-query';
import { EntityType } from '@/__generated__/API';

export type SearchEntitiesFilterInput = {
  query?: string;
  type?: EntityType[];
  sortFields?: string[];
  sortDirections?: string[];
  size?: number;
};

export function searchEntitiesVariables({
  query,
  type,
  size,
  sortDirections,
  sortFields,
}: SearchEntitiesFilterInput = {}) {
  return {
    size: size || 50,
    sortFields: sortFields || ['order'],
    sortDirections: sortDirections || ['ASC'],
    ...(query ? { query } : {}),
    ...(type?.length ? { type } : {}),
  };
}

export function searchEntitiesQueryKey(
  variablesInput: SearchEntitiesFilterInput = {}
) {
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
