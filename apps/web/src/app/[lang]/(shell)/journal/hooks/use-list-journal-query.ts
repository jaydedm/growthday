import { ListJournalsFilterInput } from '../api/query-options';
import { useListJournalsByOwner } from '../api/list-by-owner';
import { useListJournalsByType } from '../api/list-by-type';
import { useSearchJournals } from '../api/search';

export function useListJournalQuery(filterInput: ListJournalsFilterInput = {}) {
  const listByOwnerResult = useListJournalsByOwner(filterInput);
  const listByTypeResult = useListJournalsByType(filterInput);
  const searchResult = useSearchJournals(filterInput);

  return filterInput.query
    ? searchResult
    : filterInput.journalType
      ? listByTypeResult
      : listByOwnerResult;
}
