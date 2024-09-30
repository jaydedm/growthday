'use client';

import { useLingui } from '@lingui/react';
import {
  useQuery,
  useQueryClient,
  useMutation,
  QueryKey
} from '@tanstack/react-query';
import { produce } from 'immer';
import assign from 'lodash-es/assign';
import { useGraphqlClient } from '@/libs/amplify/client';
import { authStore } from '@/stores/auth-store';
import { checklistStore } from '@/stores/checklist-store';
import { snackbarStore } from '@/stores/snackbar-store';
import { createChecklistAPI } from './checklist';
import { Checklist, CreateChecklistInput } from './types';
import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
dayjs.extend(utc);
dayjs.extend(timezone);

/**
 * Returns the active react query key for accesssing the checklist cache.
 */
export function useListAllChecklistsQueryKey() {
  const queryVariables = {
    owner: authStore.use.userId(),
    date: {
      between: [
        checklistStore.use.startDate().format('YYYY-MM-DD'),
        checklistStore.use.startDate().add(1, 'week').format('YYYY-MM-DD')
      ] as [string, string]
    }
  };
  const queryKey = ['ListAllChecklists', queryVariables] as QueryKey;
  return queryKey;
}

/**
 * A hook that returns a react query mutation function for creating a new checklist.
 */
export function useCreateChecklist() {
  const listQueryKey = useListAllChecklistsQueryKey();
  const getQueryKey = getChecklistQueryKey();
  const queryClient = useQueryClient();
  const graphqlClient = useGraphqlClient();
  const checklistAPI = createChecklistAPI(graphqlClient);
  const { i18n } = useLingui();

  return useMutation({
    mutationFn: async (input: CreateChecklistInput) => {
      const response = await checklistAPI.create(input);
      return response;
    },
    onMutate: (input: CreateChecklistInput) => {
      const today = checklistStore.get.today();
      const now = dayjs.tz()
        .set('year', today.year())
        .set('month', today.month())
        .set('date', today.date()).toISOString();
      const newChecklist = { ...input, createdAt: now, updatedAt: now };
      // update list cache
      const previousListData = queryClient.getQueriesData<Checklist[]>(
        {
          queryKey: listQueryKey
        }
      );
      previousListData.forEach(([queryKey, previousData]) => {
        if (previousData) {
          queryClient.setQueryData(queryKey, () => {
            return produce(previousData ?? [], (draft) => {
              draft.push(newChecklist);
            });
          });
        }
      });
      // update get cache
      const previousGetData = queryClient.getQueriesData<Checklist>({ queryKey: getQueryKey });
      previousGetData.forEach(([queryKey, previousData]) => {
        if (previousData) {
          queryClient.setQueryData(queryKey, newChecklist);
        }
      });
      // queryClient.setQueryData(getQueryKey, () => {
      //   return newChecklist;
      // });
      return {
        previousListData,
        previousGetData
      };
    },
    onError: (error, input, context) => {
      console.error('Error creating Checklist: ', error, input);
      // rollback list cache
      context?.previousListData.forEach(([queryKey, data]) => {
        if (data) {
          queryClient.setQueryData(queryKey, data);
        }
      });
      // rollback get cache
      context?.previousGetData.forEach(([queryKey, data]) => {
        if (data) {
          queryClient.setQueryData(queryKey, data);
        }
      });
      snackbarStore.set.create(
        'error',
        i18n.t({
          id: 'checklist.errors.create',
          message: 'Error creating Checklist. Please try again later!'
        })
      );
    },
    onSuccess: async (data) => {
      queryClient.setQueryData(getQueryKey, () => {
        return data;
      });
    }
  });
}

/**
 * A hook that returns a react query function for listing all checklists.
 */
export function useListAllChecklists() {
  const queryKey = useListAllChecklistsQueryKey();
  const graphqlClient = useGraphqlClient();
  const checklistAPI = createChecklistAPI(graphqlClient);
  const { i18n } = useLingui();

  return useQuery({
    queryKey,
    queryFn: async () => {
      try {
        const results = await checklistAPI.listAll();
        return results as Checklist[];
      } catch (e) {
        console.log('Error listing Checklists: ', e);
        snackbarStore.set.create(
          'error',
          i18n.t({
            id: 'checklist.errors.list',
            message: 'Error listing Checklists. Please try again later!'
          })
        );
      }
    }
  });
}

/**
 * A hook that returns a react query function for fetching a checklist by date.
 */
export function useGetChecklist(date: string) {
  const queryKey = getChecklistQueryKey(date);
  const graphqlClient = useGraphqlClient();
  const checklistAPI = createChecklistAPI(graphqlClient);
  const { i18n } = useLingui();

  return useQuery({
    queryKey,
    queryFn: async () => {
      try {
        const owner = authStore.get.userId() || "";
        const result = await checklistAPI.get(owner, date);
        return (result as unknown as Checklist) || null;
      } catch (e) {
        console.log('Error fetching Checklist: ', e);
        snackbarStore.set.create(
          'error',
          i18n.t({
            id: 'checklist.errors.get',
            message: 'Error fetching Checklist. Please try again later!'
          })
        );
      }
    },
    enabled: authStore.useTracked.isSignedIn()
  });
}

/**
 * A hook that returns a react query mutation function for updating an existing checklist.
 */
export function useUpdateChecklist() {
  const listQueryKey = useListAllChecklistsQueryKey();
  const queryClient = useQueryClient();
  const graphqlClient = useGraphqlClient();
  const checklistAPI = createChecklistAPI(graphqlClient);
  const { i18n } = useLingui();

  return useMutation({
    mutationFn: async (input: Checklist) => {
      const response = await checklistAPI.update(input);
      return response;
    },
    onMutate: async (input: Checklist) => {
      const getQueryKey = getChecklistQueryKey(input.date);

      // Cancel any outgoing refetches
      // (so they don't overwrite our optimistic update)
      // await queryClient.cancelQueries({ queryKey: listQueryKey });
      // await queryClient.cancelQueries({ queryKey: getQueryKey });

      // update list cache
      const previousListData = queryClient.getQueriesData<Checklist[]>({
        queryKey: listQueryKey
      });
      previousListData.forEach(([queryKey, previousData]) => {
        if (previousData) {
          queryClient.setQueryData(queryKey, () => {
            return previousData.map(checklist => checklist.date === input.date ? input : checklist);
          });
        }
      });
      previousListData.forEach(([queryKey, previousData]) => {
        if (previousData) {
          queryClient.setQueryData<Checklist[]>(queryKey, () => {
            return produce(previousData ?? {}, (draft) => {
              draft.forEach((writable) => {
                if (writable.date === input.date) {
                  assign(writable, input);
                }
              });
            });
          });
        }
      });

      // update get cache
      const previousGetData = queryClient.getQueriesData<Checklist>({
        queryKey: getQueryKey
      });
      previousGetData.forEach(([queryKey, previousData]) => {
        if (previousData) {
          queryClient.setQueryData<Checklist>(queryKey, input as Checklist);
        }
      });

      return {
        previousListData,
        previousGetData
      };
    },
    onError: (error, input, context) => {
      console.error('Error updating Checklist: ', error, input);
      // rollback list cache
      context?.previousListData.forEach(([queryKey, data]) => {
        if (data) {
          queryClient.setQueryData(queryKey, data);
        }
      });
      // rollback get cache
      context?.previousGetData.forEach(([queryKey, data]) => {
        if (data) {
          queryClient.setQueryData(queryKey, data);
        }
      });
      snackbarStore.set.create(
        'error',
        i18n.t({
          id: 'checklist.errors.update',
          message: 'Error updating Checklist. Please try again later!'
        })
      );
    }
  });
}

/**
 * A hook that returns a react query mutation function for deleting an existing checklist.
 */
export function useDeleteChecklist() {
  const listQueryKey = useListAllChecklistsQueryKey();
  const queryClient = useQueryClient();
  const graphqlClient = useGraphqlClient();
  const checklistAPI = createChecklistAPI(graphqlClient);
  const { i18n } = useLingui();

  return useMutation({
    mutationFn: async (date: string) => {
      const response = await checklistAPI.delete(date);
      return response;
    },
    onMutate: async (date: string) => {
      const getQueryKey = getChecklistQueryKey(date);

      // Cancel any outgoing refetches
      // (so they don't overwrite our optimistic update)
      await queryClient.cancelQueries({ queryKey: listQueryKey });
      await queryClient.cancelQueries({ queryKey: getQueryKey });

      // update list cache
      const previousListData = queryClient.getQueriesData<Checklist[]>({
        queryKey: listQueryKey
      });
      previousListData.forEach(([queryKey, previousData]) => {
        if (previousData) {
          queryClient.setQueryData(queryKey, () => {
            return previousData.filter(checklist => checklist.date !== date);
          });
        }
      });

      // update get cache
      const previousGetData = queryClient.getQueriesData<Checklist>({
        queryKey: getQueryKey
      });
      previousGetData.forEach(([queryKey, previousData]) => {
        if (previousData) {
          queryClient.setQueryData(queryKey, () => undefined);
        }
      });

      return {
        previousListData,
        previousGetData
      };
    },
    onError: (error, input, context) => {
      console.error('Error deleting Checklist: ', error, input);
      // rollback list cache
      context?.previousListData.forEach(([queryKey, data]) => {
        if (data) {
          queryClient.setQueryData(queryKey, data);
        }
      });
      // rollback get cache
      context?.previousGetData.forEach(([queryKey, data]) => {
        if (data) {
          queryClient.setQueryData(queryKey, data);
        }
      });
      snackbarStore.set.create(
        'error',
        i18n.t({
          id: 'checklist.errors.delete',
          message: 'Error deleting Checklist. Please try again later!'
        })
      );
    }
  });
}

/**
 * Returns the query key for the get checklist query.
 */
export function getChecklistQueryKey(
  date: string = checklistStore.get.selectedDate().format('YYYY-MM-DD')
) {
  const queryKey = ['GetChecklist', { date }];
  return queryKey;
}
