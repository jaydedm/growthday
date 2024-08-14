import { ListJournalsFilterInput } from '../api/query-options';
import { useListJournals } from '../api/list';
import { useSearchJournals } from '../api/search';

export function useListJournalQuery(filterInput: ListJournalsFilterInput = {}) {
  const listResult = useListJournals(filterInput);
  const searchResult = useSearchJournals(filterInput);

  return filterInput.query || filterInput.journalType
    ? searchResult
    : listResult;
}
