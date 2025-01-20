import { JournalType } from '@/__generated__/API';

export type ListJournalsFilterInput = {
  query?: string;
  journalType?: JournalType | '';
  size?: number;
  parentId?: string;
};

export function listJournalsVariables({
  query,
  journalType,
  size,
  parentId
}: ListJournalsFilterInput = {}) {
  return {
    size: size || 10,
    ...(query ? { query } : {}),
    ...(journalType ? { journalType } : {}),
    ...(parentId ? { parentId } : {})
  };
}

export function listJournalsQueryKey(
  owner: string,
  variablesInput: ListJournalsFilterInput = {}
) {
  return [
    'ListJournals',
    owner,
    listJournalsVariables(variablesInput)
  ] as const;
}

export type ListJournalQueryKey = ReturnType<typeof listJournalsQueryKey>;
