'use client';

/**
 * @file Defines the journal store using Zustand for managing journal entry state.
 */

import { JournalImageInput, JournalType } from '@/__generated__/API';
import { idbStorage } from '@/stores/idb-storage';
import { MessageDescriptor } from '@lingui/core';
import assign from 'lodash-es/assign';
import { createStore } from 'zustand-x';
import { createJSONStorage } from 'zustand/middleware';

/** Represents the structure for creating a new journal entry. */
export type JournalStoreCreateItem = {
  type: JournalType;
  customPrompts: MessageDescriptor[];
  images: JournalImageInput[];
  responses: string[];
};

/** Represents the structure for updating an existing journal entry. */
export type JournalStoreUpdateItem = {
  responses: string[];
};

/** Represents the overall structure of the journal store. */
export type JournalStore = {
  create: JournalStoreCreateItem;
  update: Record<string, JournalStoreUpdateItem>;
};

/** The initial value for the journal store. */
const initialValue: JournalStore = {
  create: {
    type: JournalType.CUSTOM,
    images: [],
    responses: [],
    customPrompts: []
  },
  update: {}
};

/**
 * Zustand store for managing journal entries and their states.
 * Includes methods for setting responses, updating data, and resetting the store.
 */
export const journalStore = createStore('journal')<JournalStore>(initialValue, {
  persist: {
    enabled: true,
    storage: createJSONStorage(() => idbStorage)
  }
}).extendActions((set, get, api) => ({
  /**
   * Sets a response in the create object at the specified index.
   * @param index - The index of the response to set.
   * @param response - The response string to set.
   */
  setCreateIndexedResponse(index: number, response: string) {
    set.state((draft) => {
      draft.create.responses[index] = response;
    });
  },

  /**
   * Sets partial data in the create object.
   * @param input - The partial data to assign to the create object.
   */
  setCreateData(input: Partial<JournalStoreCreateItem>) {
    set.state((draft) => {
      assign(draft.create, input);
    });
  },

  /**
   * Sets a response in the update object for the specified ID at the specified index.
   * @param id - The ID of the update object.
   * @param index - The index of the response to set.
   * @param response - The response string to set.
   */
  setUpdateIndexedResponse(id: string, index: number, response: string) {
    set.state((draft) => {
      if (!draft.update[id]) {
        draft.update[id] = { responses: [] };
      }
      draft.update[id].responses[index] = response;
    });
  },

  /**
   * Sets the responses array for the specified ID in the update object.
   * @param id - The ID of the update object.
   * @param responses - The responses array to set.
   */
  setUpdateResponses(id: string, responses: string[]) {
    set.state((draft) => {
      draft.update[id] = { responses };
    });
  },

  /**
   * Resets the responses for the specified ID in the update object.
   * @param id - The ID of the update object to reset.
   */
  resetUpdateResponses(id: string) {
    set.state((draft) => {
      delete draft.update[id];
    });
  },

  /**
   * Resets the entire journal store to its initial value.
   */
  reset() {
    set.state((draft) => {
      draft.create = initialValue.create;
      draft.update = initialValue.update;
    });
  }
}));
