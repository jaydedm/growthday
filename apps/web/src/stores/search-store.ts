import { createStore } from 'zustand-x';

type SearchStore = {
  query: string;
};

/**
 * A local state store for search.
 */
export const searchStore = createStore('calendar')<SearchStore>({
  query: ''
}).extendActions((set, get) => ({
  resetState: () => {
    set.query('');
  }
}));
