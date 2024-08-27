'use client';

import { useLingui } from '@lingui/react';
import { produce } from 'immer';
import assign from 'lodash-es/assign';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { useGraphqlClient } from '@/libs/amplify/client';
import { authStore } from '@/stores/auth-store';
import { snackbarStore } from '@/stores/snackbar-store';
import { createChecklistItemAPI } from './checklist-item';
import { createChecklistItemCache } from './checklist-item-cache';
import { createChecklistCache } from './checklist-cache';
import { useListAllChecklistsQueryKey } from './use-checklist';
import {
  useCreateChecklist,
  useUpdateChecklist,
  useDeleteChecklist
} from './use-checklist';
import { ChecklistItem, CreateChecklistItemInput } from './types';
import {
  listChecklistItemsByOwnerAndDateQueryKey,
  listDailyRecurringChecklistItemsQueryKey,
  listWeeklyRecurringChecklistItemsQueryKey
} from './checklist-item';
import { getChecklistQueryKey } from './use-checklist';
import { Checklist } from './types';
import { ItemFrequency } from '@/__generated__/API';

/**
 * A hook that returns a react query mutation function for creating a new checklist item.
 */
export function useCreateChecklistItem() {
  const checklistItemQueryKey = listChecklistItemsByOwnerAndDateQueryKey();
  const queryClient = useQueryClient();
  const graphqlClient = useGraphqlClient();
  const checklistItemAPI = createChecklistItemAPI(graphqlClient);
  const checklistItemCache = createChecklistItemCache(
    checklistItemQueryKey,
    queryClient
  );
  const { i18n } = useLingui();

  return useMutation({
    mutationFn: async (input: CreateChecklistItemInput) => {
      const response = await checklistItemAPI.create(input);
      return response as ChecklistItem;
    },
    onMutate: (input) => {
      const newChecklistItem = { ...input, createdAt: '', updatedAt: '' };
      const previousData = checklistItemCache.add(newChecklistItem);
      return { previousData };
    },
    /* The creation of a new checklist item failed */
    onError: (error, input) => {
      console.error('Error creating ChecklistItem: ', error, input);
      snackbarStore.set.create(
        'error',
        i18n.t({
          id: 'checklist-item.errors.create',
          message: 'Error creating Checklist Item. Please try again later!'
        })
      );
    }
    /* The creation of a new checklist item was a success */
    // onSuccess: async (checklistItem) => {
    //   // look for an existing checklist in the cache
    //   const checklist = checklistCache.get(checklistItem.date);
    //   if (!checklist) {
    //     // if no checklist exists, create one
    //     await createChecklist({
    //       owner: authStore.get.userId()!,
    //       date: checklistItem.date,
    //       items: [
    //         {
    //           itemId: checklistItem.id,
    //           completed: false,
    //           deleted: false
    //         }
    //       ]
    //     });
    //   } else {
    //     // if a checklist already exists, update
    //     await updateChecklist({
    //       ...checklist,
    //       owner: authStore.get.userId()!,
    //       items: [
    //         ...checklist.items,
    //         {
    //           itemId: checklistItem.id,
    //           completed: false,
    //           deleted: false
    //         }
    //       ]
    //     });
    //   }
    // }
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
  // const queryKey = listChecklistItemsByOwnerAndDateQueryKey();
  const queryClient = useQueryClient();
  const graphqlClient = useGraphqlClient();
  const checklistItemAPI = createChecklistItemAPI(graphqlClient);
  // const checklistItemCache = createChecklistItemCache(queryKey, queryClient);
  const { i18n } = useLingui();

  return useMutation({
    mutationFn: async (input: ChecklistItem) => {
      const response = await checklistItemAPI.update(input);
      return response;
    },
    onMutate: async (input) => {
      // update checklist items by selected date cache
      const previousSelectedDateData = queryClient.getQueriesData<
        ChecklistItem[]
      >({
        queryKey: listChecklistItemsByOwnerAndDateQueryKey()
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
      const previousDailyData = queryClient.getQueriesData<ChecklistItem[]>({
        queryKey: listDailyRecurringChecklistItemsQueryKey()
      });

      const previousWeeklyData = queryClient.getQueriesData<ChecklistItem[]>({
        queryKey: listWeeklyRecurringChecklistItemsQueryKey()
      });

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
          // remove from weekly recurring checklist item cache
          previousWeeklyData.forEach(([queryKey, previousData]) => {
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
          break;
        case ItemFrequency.WEEKLY:
          // upsert to weekly recurring checklist item cache
          previousWeeklyData.forEach(([queryKey, previousData]) => {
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
          // remove from weekly recurring checklist item cache
          previousWeeklyData.forEach(([queryKey, previousData]) => {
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
        previousDailyData,
        previousWeeklyData
      };
    },
    onError: (error, input, context) => {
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
      context?.previousWeeklyData.forEach(([queryKey, checklistItemData]) => {
        if (checklistItemData) {
          queryClient.setQueryData(queryKey, checklistItemData);
        }
      });
      console.error('Error updating Checklist Item: ', error, input);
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
  const queryKey = listChecklistItemsByOwnerAndDateQueryKey();
  const queryClient = useQueryClient();
  const graphqlClient = useGraphqlClient();
  const checklistItemAPI = createChecklistItemAPI(graphqlClient);
  const checklistItemCache = createChecklistItemCache(queryKey, queryClient);
  const checklistQueryKey = useListAllChecklistsQueryKey();
  const checklistCache = createChecklistCache(checklistQueryKey, queryClient);
  const { i18n } = useLingui();
  const { mutateAsync: updateChecklist } = useUpdateChecklist();
  const { mutateAsync: deleteChecklist } = useDeleteChecklist();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await checklistItemAPI.delete(id);
      return response;
    },
    onMutate: (id: string) => {
      const previousData = checklistItemCache.remove(id);
      return { previousData };
    },
    /* The deletion of an existing checklist item failed */
    onError: (error, input, context) => {
      context?.previousData.forEach(([queryKey, checklistItemData]) => {
        if (checklistItemData) {
          queryClient.setQueryData(queryKey, checklistItemData);
        }
      });
      console.error('Error deleting Checklist Item: ', error, input);
      snackbarStore.set.create(
        'error',
        i18n.t({
          id: 'checklist-item.errors.delete',
          message: 'Error deleting Checklist Item. Please try again later!'
        })
      );
    }
    /* The deletion of an existing checklist item was a success */
    // onSuccess: async (checklistItem) => {
    //   // look for an existing checklist in the cache
    //   const checklist = checklistCache.get(checklistItem.date);
    //   if (checklist) {
    //     // if there is one or less checklist item entries, delete the checklist
    //     if (checklist && checklist.items.length <= 1) {
    //       return await deleteChecklist(checklist.date);
    //     }

    //     // if there is 2 or more checklist item entries, remove the related checklist item entry
    //     if (checklist && checklist.items.length > 1) {
    //       const updatedItems = checklist.items.filter(
    //         (item) => item.itemId !== checklistItem.id
    //       );
    //       const updatedChecklist = { ...checklist, items: updatedItems };
    //       return await updateChecklist(updatedChecklist);
    //     }
    //   }
    // },
    // onSettled: () => {
    //   queryClient.invalidateQueries({ queryKey });
    // }
  });
}
