import { JournalType } from '@/__generated__/API';
// import { journalSelectionSet } from '../types';
import { QueryKey } from '@tanstack/react-query';

export type ListJournalsFilterInput = {
  query?: string;
  type?: JournalType[];
};

export function listJournalsVariables({
  query,
  type,
}: ListJournalsFilterInput = {}) {
  return {
    size: 50,
    sortFields: ['datetime'],
    sortDirections: ['DESC'],
    ...(query ? { query } : {}),
    ...(type?.length ? { type } : {}),
    // selectionSet: journalSelectionSet,
  };
}

export function listJournalsQueryKey(
  variablesInput: ListJournalsFilterInput = {}
) {
  return ['ListJournals', listJournalsVariables(variablesInput)] as QueryKey;
}
