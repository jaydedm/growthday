import { QueryKey } from '@tanstack/react-query';
import {
  ListNoteByEntityIdAndEntityPositionQueryVariables,
} from '@/__generated__/API';

export function listNotesByEntityQueryKey(
  variables: ListNoteByEntityIdAndEntityPositionQueryVariables
) {
  return ['ListNotes', variables] as QueryKey;
}
