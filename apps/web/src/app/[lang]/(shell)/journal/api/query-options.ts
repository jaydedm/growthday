import { JournalType } from '@/__generated__/API';
import { QueryKey } from '@tanstack/react-query';

export type SearchJournalsFilterInput = {
  query?: string;
  journalType?: JournalType[];
  sortFields?: string[];
  sortDirections?: string[];
  size?: number;
};

export function searchJournalsVariables({
  query,
  journalType,
  size,
  sortDirections,
  sortFields
}: SearchJournalsFilterInput = {}) {
  return {
    size: size || 50,
    sortFields: sortFields || ['datetime'],
    sortDirections: sortDirections || ['DESC'],
    ...(query ? { query } : {}),
    ...(journalType?.length ? { journalType } : {})
  };
}

export function searchJournalsQueryKey(
  variablesInput: SearchJournalsFilterInput = {}
) {
  return ['SearchJournals', searchJournalsVariables(variablesInput)] as const;
}

export type SearchJournalQueryKey = ReturnType<typeof searchJournalsQueryKey>;
