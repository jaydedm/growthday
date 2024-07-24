import { createStore } from 'zustand-x';
import { EntityType } from '@/__generated__/API';

type NoteStore = {
  filter: EntityType | undefined;
  pinned: boolean;
};

/**
 * A local state store for notes.
 */
export const noteStore = createStore('calendar')<NoteStore>({
  filter: undefined,
  pinned: false
}).extendActions((set, get) => ({
  resetState: () => {
    set.filter(undefined);
    set.pinned(false);
  }
}));
