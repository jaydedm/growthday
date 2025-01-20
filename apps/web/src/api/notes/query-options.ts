import {
  SearchNotesPinnedState,
  SearchNotesQueryVariables
} from '@/__generated__/API';
import { NoteFilterType } from '@/stores/note-store';

/**
 * Returns the search notes query variables.
 */
export function searchNotesQueryVariables(
  query: string,
  filter: NoteFilterType | undefined,
  pinned: boolean
) {
  let queryVariables: SearchNotesQueryVariables = {
    size: 10,
    sortFields: ['createdAt'],
    sortDirections: ['desc'],
    ...(query ? { query } : {}),
    ...(filter?.entityType ? { entityType: filter.entityType } : {}),
    ...(filter?.parentType ? { parentType: [filter.parentType] } : {}),
    ...(pinned ? { pinnedState: SearchNotesPinnedState.PINNED } : {})
  };

  return queryVariables;
}

/**
 * Returns the query key for the search notes by owner query.
 */
export function searchNotesQueryKey(
  query: string,
  owner: string,
  filter: NoteFilterType | undefined,
  pinned: boolean
) {
  const queryVariables = searchNotesQueryVariables(query, filter, pinned);
  return ['SearchNotes', owner, queryVariables] as const;
}
