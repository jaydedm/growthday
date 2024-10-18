import { EntityType } from '@/__generated__/API';
import { NoteItem } from '@/api/notes/types';
import { createStore } from 'zustand-x';

type NoteStore = {
  /** The Search Query string */
  query: string;
  /** Stores the list/search notes query filter for entityType. */
  filter: EntityType | undefined;
  /** Stores the list/search notes query filter for pinned. */
  pinned: boolean;
  /** Stores which note is currently selected for editing. */
  selected: NoteItem | undefined;
  /** Stores whether the note editor content has passed validation. */
  selectedContentValid: boolean;
};

/**
 * A local state store for notes.
 */
export const noteStore = createStore('notes')<NoteStore>({
  query: '',
  filter: undefined,
  pinned: false,
  selected: undefined,
  selectedContentValid: false
}).extendActions((set, get) => ({
  resetState: () => {
    set.query('');
    set.filter(undefined);
    set.pinned(false);
    set.selected(undefined);
    set.selectedContentValid(false);
  }
}));
