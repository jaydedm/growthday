import { QueryKey } from '@tanstack/react-query';
import { ListNotesQueryVariables, ListNoteByEntityIdAndEntityPositionQueryVariables } from '@/__generated__/API';

export function listNotesByEntityQueryKey(variables: ListNoteByEntityIdAndEntityPositionQueryVariables | ListNotesQueryVariables) {
  return ['ListNotes', variables] as QueryKey;
}

