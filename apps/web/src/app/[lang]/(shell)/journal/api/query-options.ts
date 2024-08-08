import { JournalType } from '@/__generated__/API';

export type ListJournalsFilterInput = {
  query?: string;
  journalType?: JournalType | '';
  size?: number;
};

export function listJournalsVariables({
  query,
  journalType,
  size
}: ListJournalsFilterInput = {}) {
  return {
    size: size || 10,
    ...(query ? { query } : {}),
    ...(journalType ? { journalType } : {})
  };
}

export function listJournalsQueryKey(
  variablesInput: ListJournalsFilterInput = {}
) {
  return ['ListJournals', listJournalsVariables(variablesInput)] as const;
}

export type ListJournalQueryKey = ReturnType<typeof listJournalsQueryKey>;
