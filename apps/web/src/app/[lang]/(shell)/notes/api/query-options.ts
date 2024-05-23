import { QueryKey } from '@tanstack/react-query';

export type ListNotesFilterInput = {
  query?: string;
};

export function listNotesVariables({
  query,
}: ListNotesFilterInput = {}) {
  return {
    size: 16,
    sortFields: ['createdAt'],
    sortDirections: ['DESC'],
    query
  };
}

export function listNotesQueryKey(
  variablesInput: ListNotesFilterInput = {}
) {
  return ['ListNotes', listNotesVariables(variablesInput)] as QueryKey;
}
