'use client';

import { useLingui } from '@lingui/react';
import { produce } from 'immer';
import assign from 'lodash-es/assign';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { useGraphqlClient } from '@/libs/amplify/client';
import { authStore } from '@/stores/auth-store';
import { checklistStore } from '@/stores/checklist-store';
import { snackbarStore } from '@/stores/snackbar-store';
import { createChecklistItemAPI } from './checklist-item';
import { ChecklistItem, CreateChecklistItemInput } from './types';
import {
  listChecklistItemsByOwnerAndDateQueryKey,
  listDailyRecurringChecklistItemsQueryKey,
  listWeeklyRecurringChecklistItemsQueryKey
} from './checklist-item';
import { ItemFrequency, ModelSortDirection } from '@/__generated__/API';
import { sortByDate } from '@/utils/sort-by-date';
import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
dayjs.extend(utc);
dayjs.extend(timezone);

/**
 * A hook that returns a react query mutation function for creating a new checklist item.
 */
export function useCreateChecklistItem() {
  const listByDateQueryKey = listChecklistItemsByOwnerAndDateQueryKey();
  const listDailyQueryKey = listDailyRecurringChecklistItemsQueryKey();
  const queryClient = useQueryClient();
  const graphqlClient = useGraphqlClient();
  const checklistItemAPI = createChecklistItemAPI(graphqlClient);
  const { i18n } = useLingui();

  return useMutation({
    mutationFn: async (input: CreateChecklistItemInput) => {
      const response = await checklistItemAPI.create(input);
      return response as ChecklistItem;
    },
    onMutate: (input) => {
      const today = checklistStore.get.today();
      const now = dayjs.tz()
        .set('year', today.year())
        .set('month', today.month())
        .set('date', today.date()).toISOString();

      const newChecklistItem = { ...input, createdAt: now, updatedAt: now, endDate: undefined };
      // update list by date cache
      const previousListByDateData = queryClient.getQueriesData<ChecklistItem[]>({
        queryKey: listByDateQueryKey
      });
      previousListByDateData.forEach(([queryKey, previousData]) => {
        if (previousData) {
          queryClient.setQueryData(queryKey, () => {
            const updatedCache = produce(previousData ?? {}, (draft) => {
              draft.push(newChecklistItem);
            });
            return sortByDate(updatedCache, 'createdAt', ModelSortDirection.ASC);
          });
        }
      });
      const listAllChecklistsQueryKey = ['ListAllChecklistItems', {}];
      // update list all cache
      const previousListAllData = queryClient.getQueriesData<ChecklistItem[]>({
        queryKey: listAllChecklistsQueryKey
      });
      previousListAllData.forEach(([queryKey, previousData]) => {
        if (previousData) {
          queryClient.setQueryData(queryKey, [...previousData, newChecklistItem]);
        }
      });
      // update list all daily cache
      const previousListDailyData = input.frequency === ItemFrequency.DAILY
        ? queryClient.getQueriesData<ChecklistItem[]>({
          queryKey: listDailyQueryKey
        })
        : [];
      previousListDailyData.forEach(([queryKey, previousData]) => {
        if (previousData) {
          queryClient.setQueryData(queryKey, [...previousData, newChecklistItem]);
        }
      });
      return {
        previousListByDateData,
        previousListAllData,
        previousListDailyData
      }
    },
    /* The creation of a new checklist item failed */
    onError: (error, input, context) => {
      console.error('Error creating ChecklistItem: ', error, input);
      // rollback list by date cache
      context?.previousListByDateData.forEach(([queryKey, data]) => {
        if (data) {
          queryClient.setQueryData(queryKey, data);
        }
      });
      context?.previousListAllData.forEach(([queryKey, data]) => {
        if (data) {
          queryClient.setQueryData(queryKey, data);
        }
      });
      context?.previousListDailyData.forEach(([queryKey, data]) => {
        if (data) {
          queryClient.setQueryData(queryKey, data);
        }
      });
      snackbarStore.set.create(
        'error',
        i18n.t({
          id: 'checklist-item.errors.create',
          message: 'Error creating Checklist Item. Please try again later!'
        })
      );
    },
  });
}

/**
 * A hook that returns a react query useQuery hook for listing all checklist items.
 */
export function useListAllChecklistItems() {
  const queryKey = ['ListAllChecklistItems', {}];
  const graphqlClient = useGraphqlClient();
  const checklistItemAPI = createChecklistItemAPI(graphqlClient);
  const { i18n } = useLingui();

  return useQuery({
    queryKey,
    queryFn: async () => {
      try {
        const results = await checklistItemAPI.listAll();
        return results as ChecklistItem[];
      } catch (e) {
        console.log('Error listing ChecklistItem: ', e);
        snackbarStore.set.create(
          'error',
          i18n.t({
            id: 'checklist-item.errors.list',
            message: 'Error listing Checklist Items. Please try again later!'
          })
        );
      }
    },
    enabled: authStore.useTracked.isSignedIn()
  });
}

/**
 * A hook that returns a react query useQuery hook for listing all checklist items for a selected date.
 */
export function useListAllChecklistItemsForSelectedDate() {
  const queryKey = listChecklistItemsByOwnerAndDateQueryKey();
  const graphqlClient = useGraphqlClient();
  const checklistItemAPI = createChecklistItemAPI(graphqlClient);
  const { i18n } = useLingui();

  return useQuery({
    queryKey,
    queryFn: async () => {
      try {
        const results = await checklistItemAPI.listAllForSelectedDate();
        return sortByDate(results, 'createdAt', ModelSortDirection.ASC);
      } catch (e) {
        console.log('Error listing ChecklistItem: ', e);
        snackbarStore.set.create(
          'error',
          i18n.t({
            id: 'checklist-item.errors.list',
            message: 'Error listing Checklist Items. Please try again later!'
          })
        );
      }
    },
    enabled: authStore.useTracked.isSignedIn()
  });
}

/**
 * A hook that returns a react query useQuery hook for listing all daily recurring checklist items.
 */
export function useListAllDailyRecurringChecklistItems() {
  const queryKey = listDailyRecurringChecklistItemsQueryKey();
  const graphqlClient = useGraphqlClient();
  const checklistItemAPI = createChecklistItemAPI(graphqlClient);
  const { i18n } = useLingui();

  return useQuery({
    queryKey,
    queryFn: async () => {
      try {
        const results = await checklistItemAPI.listAllDailyRecurring();
        return sortByDate<ChecklistItem>(results, 'createdAt', ModelSortDirection.ASC);
      } catch (e) {
        console.log('Error listing ChecklistItem: ', e);
        snackbarStore.set.create(
          'error',
          i18n.t({
            id: 'checklist-item.errors.list',
            message: 'Error listing Checklist Items. Please try again later!'
          })
        );
      }
    },
    enabled: authStore.useTracked.isSignedIn()
  });
}

/**
 * A hook that returns a react query useQuery hook for listing all weekly recurring checklist items by weekday.
 */
export function useListAllWeeklyRecurringChecklistItems() {
  const queryKey = listWeeklyRecurringChecklistItemsQueryKey();
  const graphqlClient = useGraphqlClient();
  const checklistItemAPI = createChecklistItemAPI(graphqlClient);
  const { i18n } = useLingui();

  return useQuery({
    queryKey,
    queryFn: async () => {
      try {
        const results = await checklistItemAPI.listAllWeeklyRecurring();
        return results as ChecklistItem[];
      } catch (e) {
        console.log('Error listing ChecklistItem: ', e);
        snackbarStore.set.create(
          'error',
          i18n.t({
            id: 'checklist-item.errors.list',
            message: 'Error listing Checklist Items. Please try again later!'
          })
        );
      }
    },
    enabled: authStore.useTracked.isSignedIn()
  });
}

/**
 * A hook that returns a react query mutation function for updating an existing checklist item.
 */
export function useUpdateChecklistItem() {
  const listByDateQueryKey = listChecklistItemsByOwnerAndDateQueryKey();
  const dailyQueryKey = listDailyRecurringChecklistItemsQueryKey();
  const queryClient = useQueryClient();
  const graphqlClient = useGraphqlClient();
  const checklistItemAPI = createChecklistItemAPI(graphqlClient);
  const { i18n } = useLingui();

  return useMutation({
    mutationFn: async (input: ChecklistItem) => {
      const response = await checklistItemAPI.update(input);
      return response;
    },
    onMutate: async (input) => {

      // Cancel any outgoing refetches
      // (so they don't overwrite our optimistic update)
      await queryClient.cancelQueries({ queryKey: listByDateQueryKey });
      await queryClient.cancelQueries({ queryKey: dailyQueryKey });

      // update checklist items by selected date cache
      const previousSelectedDateData = queryClient.getQueriesData<ChecklistItem[]>({
        queryKey: listByDateQueryKey
      });
      previousSelectedDateData.forEach(([queryKey, previousData]) => {
        if (previousData) {
          queryClient.setQueryData<ChecklistItem[]>(queryKey, () => {
            return produce(previousData ?? {}, (draft) => {
              draft.forEach((writable) => {
                if (writable.id === input.id) {
                  assign(writable, input);
                }
              });
            });
          });
        }
      });

      // changing recurrence frequency requires conditional updates to both daily and weekly caches
      const previousDailyData = queryClient.getQueriesData<ChecklistItem[]>({ queryKey: dailyQueryKey });

      switch (input.frequency) {
        case ItemFrequency.DAILY:
          // upsert to daily recurring checklist item cache
          previousDailyData.forEach(([queryKey, previousData]) => {
            if (previousData) {
              const checklistItemExists = previousData.some(
                (checklistItem) => checklistItem.id === input.id
              );
              if (checklistItemExists) {
                queryClient.setQueryData<ChecklistItem[]>(queryKey, () => {
                  return produce(previousData ?? {}, (draft) => {
                    draft.forEach((writable) => {
                      if (writable.id === input.id) {
                        assign(writable, input);
                      }
                    });
                  });
                });
              } else {
                queryClient.setQueryData(queryKey, () => {
                  return produce(previousData ?? [], (draft) => {
                    draft.push(input);
                  });
                });
              }
            }
          });
          break;
        default:
          // remove from daily recurring checklist item cache
          previousDailyData.forEach(([queryKey, previousData]) => {
            if (previousData) {
              const updatedChecklistItems = previousData.filter(
                (checklistItem) => checklistItem.id !== input.id
              );
              queryClient.setQueryData<ChecklistItem[]>(
                queryKey,
                updatedChecklistItems
              );
            }
          });
      }
      return {
        previousSelectedDateData,
        previousDailyData
      };
    },
    onError: (error, input, context) => {
      console.error('Error updating Checklist Item: ', error, input);
      context?.previousSelectedDateData.forEach(
        ([queryKey, checklistItemData]) => {
          if (checklistItemData) {
            queryClient.setQueryData(queryKey, checklistItemData);
          }
        }
      );
      context?.previousDailyData.forEach(([queryKey, checklistItemData]) => {
        if (checklistItemData) {
          queryClient.setQueryData(queryKey, checklistItemData);
        }
      });
      snackbarStore.set.create(
        'error',
        i18n.t({
          id: 'checklist-item.errors.update',
          message: 'Error updating Checklist Item. Please try again later!'
        })
      );
    }
  });
}

/**
 * A hook that returns a react query mutation function for deleting an existing checklist item.
 */
export function useDeleteChecklistItem() {
  const listByDateQueryKey = listChecklistItemsByOwnerAndDateQueryKey();
  const queryClient = useQueryClient();
  const graphqlClient = useGraphqlClient();
  const checklistItemAPI = createChecklistItemAPI(graphqlClient);

  const { i18n } = useLingui();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await checklistItemAPI.delete(id);
      return response;
    },
    onMutate: async (id: string) => {
      // Cancel any outgoing refetches
      // (so they don't overwrite our optimistic update)
      await queryClient.cancelQueries({ queryKey: listByDateQueryKey });

      // update list cache
      const previousListData = queryClient.getQueriesData<ChecklistItem[]>({
        queryKey: listByDateQueryKey
      });
      previousListData.forEach(([queryKey, previousData]) => {
        if (previousData) {
          queryClient.setQueryData(queryKey, () => {
            return previousData.filter(checklistItem => checklistItem.id !== id);
          });
        }
      });

      const listAllChecklistsQueryKey = ['ListAllChecklistItems', {}];
      const previousListAllData = queryClient.getQueriesData<ChecklistItem[]>({
        queryKey: listAllChecklistsQueryKey
      });
      previousListAllData.forEach(([queryKey, previousData]) => {
        if (previousData) {
          queryClient.setQueryData(queryKey, () => {
            return previousData.filter(checklistItem => checklistItem.id !== id);
          });
        }
      });

      return {
        previousListData,
        previousListAllData,
      }
    },
    /* The deletion of an existing checklist item failed */
    onError: (error, input, context) => {
      console.error('Error deleting Checklist Item: ', error, input);
      // rollback list cache
      context?.previousListData.forEach(([queryKey, checklistItemData]) => {
        if (checklistItemData) {
          queryClient.setQueryData(queryKey, checklistItemData);
        }
      });
      context?.previousListAllData.forEach(([queryKey, checklistItemData]) => {
        if (checklistItemData) {
          queryClient.setQueryData(queryKey, checklistItemData);
        }
      });
      snackbarStore.set.create(
        'error',
        i18n.t({
          id: 'checklist-item.errors.delete',
          message: 'Error deleting Checklist Item. Please try again later!'
        })
      );
    }
  });
}
