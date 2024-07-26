import { createStore } from 'zustand-x';
import { EntityType } from '@/__generated__/API';
import { NoteItem } from '@/api/notes/types';

type NoteStore = {
  filter: EntityType | undefined;
  pinned: boolean;
  selected: NoteItem | undefined;
};

/**
 * A local state store for notes.
 */
export const noteStore = createStore('calendar')<NoteStore>({
  filter: undefined,
  pinned: false,
  selected: undefined
}).extendActions((set, get) => ({
  resetState: () => {
    set.filter(undefined);
    set.pinned(false);
    set.selected(undefined);
  }
}));
