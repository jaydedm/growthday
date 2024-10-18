import {
  EntityType,
  SearchNotesQueryVariables,
  ListNotesByOwnerQueryVariables
} from '@/__generated__/API';
import { authStore } from '@/stores/auth-store';
import { noteStore } from '@/stores/note-store';

/**
 * Returns the search notes query variables.
 */
export function searchNotesQueryVariables(
  query: string,
  filter: EntityType | undefined,
  pinned: boolean
) {
  const sortFields = ['pinned', 'createdAt'];
  const sortDirections = ['desc', 'desc'];

  const queryVariables: SearchNotesQueryVariables = {
    size: 10,
    sortFields,
    sortDirections,
    ...(query ? { query } : {}),
    ...(filter ? { entityType: [filter] } : {}),
    ...(pinned ? { pinned: ['true'] } : {})
  };

  return queryVariables;
}

/**
 * Returns the query key for the search notes by owner query.
 */
export function searchNotesQueryKey(
  query: string,
  filter: EntityType | undefined,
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
  filter: EntityType | undefined = noteStore.get.filter() || undefined,
  pinned: boolean = noteStore.get.pinned()
) {
  let variables: ListNotesByOwnerQueryVariables = {
    owner: authStore.get.userId()!,
    filter: {}
  };

  if (filter) {
    variables.filter!.entityType = { eq: filter as EntityType };
  }
  if (pinned === true) {
    variables.filter!.pinned = { eq: pinned };
  }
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
