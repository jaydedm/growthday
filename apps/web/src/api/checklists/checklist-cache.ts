'use client';

import { useQueryClient, QueryKey } from '@tanstack/react-query';
import { produce } from 'immer';
import assign from 'lodash-es/assign';
import { Checklist } from './types';
import { calendarStore } from '@/stores/calendar-store';

/**
 * Provides the react query cache API for Checklist.
 */
export const createChecklistCache = (
  listQueryKey: QueryKey,
  queryClient: ReturnType<typeof useQueryClient>
) => ({
  /** Add a new checklist to the react query cache. */
  add: (checklist: Checklist) => {
    const previousQueryData = queryClient.getQueriesData<Checklist[]>({
      queryKey: listQueryKey
    });
    previousQueryData.forEach(([queryKey, previousData]) => {
      if (previousData) {
        queryClient.setQueryData(queryKey, () => {
          return produce(previousData ?? {}, (draft) => {
            draft.push(checklist);
          });
        });
      }
    });
    return previousQueryData;
  },

  /** Retrieve an existing checklist by date from the react query cache. */
  get: (date: string): Checklist | undefined => {
    let result;
    const previousQueryData = queryClient.getQueriesData<Checklist[]>({
      queryKey: listQueryKey
    });
    previousQueryData.forEach(([_, previousData]) => {
      if (previousData) {
        previousData.forEach((checklist) => {
          if (checklist.date === date) {
            result = checklist;
          }
        });
      }
    });
    if (!result) {
      const previousQueryData = queryClient.getQueriesData<Checklist>({
        queryKey: [
          'GetChecklist',
          { date: calendarStore.get.selectedDate().format('YYYY-MM-DD') }
        ]
      });
      previousQueryData.forEach(([_, previousData]) => {
        if (previousData) result = previousData;
      });
    }
    return result;
  },

  /** Update an existing checklist in the react query cache. */
  update: (checklist: Checklist) => {
    const previousQueryData = queryClient.getQueriesData<Checklist[]>({
      queryKey: listQueryKey
    });
    previousQueryData.forEach(([queryKey, previousData]) => {
      if (previousData) {
        queryClient.setQueryData<Checklist[]>(queryKey, () => {
          return produce(previousData ?? {}, (draft) => {
            draft.forEach((writable) => {
              if (writable.date === checklist.date) {
                assign(writable, checklist);
              }
            });
          });
        });
      }
    });
    const previousGetQueryData = queryClient.getQueriesData<Checklist>({
      queryKey: [
        'GetChecklist',
        { date: calendarStore.get.selectedDate().format('YYYY-MM-DD') }
      ]
    });
    previousGetQueryData.forEach(([queryKey, previousData]) => {
      if (previousData) {
        queryClient.setQueryData<Checklist>(queryKey, checklist);
      }
    });
    return previousQueryData;
  },

  /** Remove an existing checklist from the react query cache. */
  remove: (date: string) => {
    const previousQueryData = queryClient.getQueriesData<Checklist[]>({
      queryKey: listQueryKey
    });
    previousQueryData.forEach(([queryKey, previousData]) => {
      if (previousData) {
        queryClient.setQueryData<Checklist[]>(queryKey, () =>
          produce(previousData, (draft) => {
            draft.filter((writable) => writable.date !== date);
          })
        );
      }
    });
    return previousQueryData;
  }
});
