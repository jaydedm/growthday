import {
  EntityType,
  ListNotesByOwnerQueryVariables,
  NoteParentType,
  SearchNotesPinnedState,
  SearchNotesQueryVariables
} from '@/__generated__/API';
import { authStore } from '@/stores/auth-store';
import { NoteFilterType, noteStore } from '@/stores/note-store';

/**
 * Returns the search notes query variables.
 */
export function searchNotesQueryVariables(
  query: string,
  filter: NoteFilterType | undefined,
  pinned: boolean
) {
  const queryVariables: SearchNotesQueryVariables = {
    size: 10,
    sortFields: ['createdAt'],
    sortDirections: ['desc'],
    ...(query ? { query } : {}),
    ...(filter?.entityType ? { entityType: [filter.entityType] } : {}),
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
  filter: NoteFilterType | undefined,
  pinned: boolean
) {
  const queryVariables = searchNotesQueryVariables(query, filter, pinned);
  return ['SearchNotes', queryVariables] as const;
}

/**
 * Returns the query key for the list notes by owner query.
 */
export function listNotesByOwnerQueryKey(
  variables: ListNotesByOwnerQueryVariables = listNotesByOwnerQueryVariables()
) {
  return ['ListAllNotesByOwner', variables] as const;
}

/**
 * Returns the list notes by owner query variables.
 */
export function listNotesByOwnerQueryVariables(
  filter: NoteFilterType | undefined = noteStore.get.filter() || undefined,
  pinned: boolean = noteStore.get.pinned()
) {
  let variables: ListNotesByOwnerQueryVariables = {
    owner: authStore.get.userId()!,
    filter: {}
  };

  if (filter?.entityType) {
    variables.filter!.entityType = { eq: filter.entityType };
  }

  if (filter?.parentType) {
    variables.filter!.parentType = { eq: filter.parentType };
  }
  // if (pinned === true) {
  //   variables.filter!.pinned = { eq: pinned };
  // }
  return variables;
}

/**
 * Returns the query key for the list notes by entity id query.
 */
export function listNotesByEntityIdQueryKey(entityId: string) {
  return ['ListAllNotesByEntityId', { entityId }] as const;
}

/**
 * Selection set for notes.
 */
export const notesSelectionSet = [
  'id',
  'entityId',
  'entityType',
  'pinned',
  'createdAt',
  'owner'
] as const;
