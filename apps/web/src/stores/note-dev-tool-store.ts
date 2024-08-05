import { createStore } from 'zustand-x';
import { EntityType } from '@/__generated__/API';
import { NoteItem } from '@/api/notes/types';

type NoteDevToolStore = {
  error: any;
  results: any;
  responses: any[];
  variables: string;
};

/**
 * A local state store for note dev tools.
 */
export const noteDevToolStore = createStore('noteDevStore')<NoteDevToolStore>({
  error: undefined,
  results: false,
  responses: [],
  variables: ''
}).extendActions((set, get) => ({
  resetQuery: () => {
    set.error(undefined);
    set.results(false);
    set.responses([]);
  },
  addResponse: (response: any) => {
    const currentResponses = get.responses();
    const updatedResponses = [...currentResponses, response];
    set.responses(updatedResponses);
    const newResults = [];
    for (const response of updatedResponses) {
      for (const note of response.data) {
        newResults.push(note);
      }
    }
    set.results(newResults);
  }
}));
