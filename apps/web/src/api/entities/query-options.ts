import { QueryKey } from '@tanstack/react-query';
import { EntityType } from '@/__generated__/API';

export type SearchEntitiesFilterInput = {
  query?: string;
  entityType?: EntityType[];
  sortFields?: string[];
  sortDirections?: string[];
  size?: number;
};

export function searchEntitiesVariables({
  query,
  entityType,
  size,
  sortDirections,
  sortFields,
}: SearchEntitiesFilterInput = {}) {
  return {
    size: size || 50,
    sortFields: sortFields || ['order'],
    sortDirections: sortDirections || ['ASC'],
    ...(query ? { query } : {}),
    ...(entityType?.length ? { entityType } : {}),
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
