'use client';

import { useQueryClient, QueryKey } from '@tanstack/react-query';
import { produce } from 'immer';
import assign from 'lodash-es/assign';
import { ChecklistItem } from './types';

/**
 * Provides the react query cache API for ChecklistItem.
 */
export const createChecklistItemCache = (
  listQueryKey: QueryKey,
  queryClient: ReturnType<typeof useQueryClient>
) => ({
  /** Add a new checklist item to the react query cache. */
  add: (checklistItem: ChecklistItem) => {
    const previousQueryData = queryClient.getQueriesData<ChecklistItem[]>({
      queryKey: listQueryKey
    });
    previousQueryData.forEach(([queryKey, previousData]) => {
      if (previousData) {
        queryClient.setQueryData(queryKey, () => {
          return produce(previousData ?? {}, (draft) => {
            draft.push(checklistItem);
          });
        });
      }
    });
    return previousQueryData;
  },

  /** Retrieve an existing checklist item by date from the react query cache. */
  get: (date: string) => {
    const previousQueryData = queryClient.getQueriesData<ChecklistItem[]>({
      queryKey: listQueryKey
    });
    previousQueryData.forEach(([_, previousData]) => {
      if (previousData) {
        previousData.forEach((checklistItem) => {
          if (checklistItem.date === date) {
            return checklistItem;
          }
        });
      }
    });
  },

  /** Update an existing checklist item in the react query cache. */
  update: (checklistItem: ChecklistItem) => {
    const previousQueryData = queryClient.getQueriesData<ChecklistItem[]>({
      queryKey: listQueryKey
    });
    previousQueryData.forEach(([queryKey, previousData]) => {
      if (previousData) {
        queryClient.setQueryData<ChecklistItem[]>(queryKey, () => {
          return produce(previousData ?? {}, (draft) => {
            draft.forEach((writable) => {
              if (writable.id === checklistItem.id) {
                assign(writable, checklistItem);
              }
            });
          });
        });
      }
    });
    return previousQueryData;
  },

  /** Remove an existing checklist item from the react query cache. */
  remove: (id: string) => {
    const previousQueryData = queryClient.getQueriesData<ChecklistItem[]>({
      queryKey: listQueryKey
    });
    previousQueryData.forEach(([queryKey, previousData]) => {
      if (previousData) {
        const updatedChecklistItems = previousData.filter(
          (checklistItem) => checklistItem.id !== id
        );
        queryClient.setQueryData<ChecklistItem[]>(
          queryKey,
          updatedChecklistItems
        );
      }
    });
    return previousQueryData;
  }
});
