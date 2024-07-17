import { QueryKey } from '@tanstack/react-query';
import { EntityType } from '@/__generated__/API';

export type ListNotesFilterInput = {
  query?: string;
  entityType?: EntityType;
};

export function listNotesVariables({
  query,
  entityType
}: ListNotesFilterInput = {}) {
  return {
    size: 50,
    sortFields: ['createdAt'],
    sortDirections: ['DESC'],
    ...(query ? { query } : {}),
    ...(entityType ? { entityType } : {})
  };
}

export function listNotesQueryKey(variablesInput: ListNotesFilterInput = {}) {
  return ['ListNotes', listNotesVariables(variablesInput)] as QueryKey;
}
