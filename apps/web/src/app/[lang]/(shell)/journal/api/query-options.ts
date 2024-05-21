import { JournalType } from '@/__generated__/API';
import { journalSelectionSet } from '../types';
import { QueryKey } from '@tanstack/react-query';

export type ListJournalsFilterInput = {
  searchTerm?: string;
  journalType?: JournalType;
};

export function listJournalsVariables({
  journalType,
  searchTerm,
}: ListJournalsFilterInput = {}) {
  return {
    // sort: [
    //   {
    //     field: SearchableJournalSortableFields.Date,
    //     direction: SearchableSortDirection.Desc,
    //   },
    //   {
    //     field: SearchableJournalSortableFields.CreatedAt,
    //     direction: SearchableSortDirection.Desc,
    //   },
    // ],
    limit: 16,
    selectionSet: journalSelectionSet,
    ...(searchTerm || journalType
      ? {
          filter: {
            ...(searchTerm
              ? {
                  responses: { contains: searchTerm },
                }
              : {}),
            ...(journalType
              ? {
                  journalType: { eq: journalType },
                }
              : {}),
          },
        }
      : {}),
  };
}

export function listJournalsQueryKey(
  variablesInput: ListJournalsFilterInput = {}
) {
  return ['ListJournals', listJournalsVariables(variablesInput)] as QueryKey;
}
