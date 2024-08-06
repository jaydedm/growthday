import { QueryKey } from '@tanstack/react-query';
import {
  EntityType,
  ListNotesByOwnerQueryVariables
} from '@/__generated__/API';
import { authStore } from '@/stores/auth-store';
import { searchStore } from '@/stores/search-store';
import { noteStore } from '@/stores/note-store';

/**
 * Returns the query key for the list notes by entity id query.
 */
export function listNotesByEntityIdQueryKey(entityId: string) {
  return ['ListAllNotesByEntityId', { entityId }] as QueryKey;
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
};

/**
 * Returns the query key for the list notes by owner query.
 */
export function listNotesByOwnerQueryKey(variables: ListNotesByOwnerQueryVariables = listNotesByOwnerQueryVariables()) {
  return ['ListAllNotesByOwner', variables] as QueryKey;
}

/**
 * Returns the search notes query variables.
 */
export function searchNotesQueryVariables() {
  const query = searchStore.get.query();
  const filter = noteStore.get.filter();
  return {
    size: 10,
    sortFields: ['createdAt'],
    sortDirections: ['DESC'],
    ...(query ? { query } : {}),
    ...(filter ? { entityType: filter } : {})
  };
}

/**
 * Returns the query key for the search notes by owner query.
 */
export function searchNotesQueryKey() {
  const queryVariables = searchNotesQueryVariables();
  return ['SearchNotes', queryVariables] as QueryKey;
}

/**
 * Returns the query key for fetching a notes content by id.
 */
export function noteContentQueryKey(id: string) {
  return ['GetNoteContent', { id }] as QueryKey;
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
