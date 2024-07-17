import { QueryKey } from '@tanstack/react-query';
import {
  ListNoteByEntityIdAndEntityPositionQueryVariables,
  ListNotesQueryVariables
} from '@/__generated__/API';

export function listNotesByEntityQueryKey(
  variables: ListNoteByEntityIdAndEntityPositionQueryVariables
) {
  return ['ListNotes', variables] as QueryKey;
}
