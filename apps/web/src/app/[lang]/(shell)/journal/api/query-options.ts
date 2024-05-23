import { JournalType } from '@/__generated__/API';
// import { journalSelectionSet } from '../types';
import { QueryKey } from '@tanstack/react-query';
import type { Schema } from '@/schema';

export type ListJournalsFilterInput = {
  query?: string;
  type?: JournalType;
};

export function listJournalsVariables({
  type,
  query,
}: ListJournalsFilterInput = {}) {
  return {
    size: 16,
    sortFields: ['datetime'],
    sortDirections: ['DESC'],
    query,
    // selectionSet: journalSelectionSet,
    // type
  };
}

export function listJournalsQueryKey(
  variablesInput: ListJournalsFilterInput = {}
) {
  return ['ListJournals', listJournalsVariables(variablesInput)] as QueryKey;
}
