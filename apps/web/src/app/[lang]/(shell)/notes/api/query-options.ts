import { QueryKey } from '@tanstack/react-query';

export type ListNotesFilterInput = {
  query?: string;
};

export function listNotesVariables({ query }: ListNotesFilterInput = {}) {
  return {
    size: 50,
    sortFields: ['createdAt'],
    sortDirections: ['DESC'],
    ...(query ? { query } : {}),
  };
}

export function listNotesQueryKey(variablesInput: ListNotesFilterInput = {}) {
  return ['ListNotes', listNotesVariables(variablesInput)] as QueryKey;
}
