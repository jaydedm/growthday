'use client';

import { useLingui } from '@lingui/react';
import {
  useQuery,
  useQueryClient,
  useMutation,
  QueryKey
} from '@tanstack/react-query';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { authStore } from '@/stores/auth-store';
import { calendarStore } from '@/stores/calendar-store';
import { snackbarStore } from '@/stores/snackbar-store';
import { createChecklistAPI } from './checklist';
import { createChecklistCache } from './checklist-cache';
import { Checklist, CreateChecklistInput } from './types';

/**
 * Returns the active react query key for accesssing the checklist cache.
 */
export function useListAllChecklistsQueryKey() {
  const queryVariables = {
    owner: authStore.use.userId(),
    date: {
      between: [
        calendarStore.use.startDate().format('YYYY-MM-DD'),
        calendarStore.use.startDate().add(1, 'week').format('YYYY-MM-DD')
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
  const queryKey = useListAllChecklistsQueryKey();
  const getQueryKey = getChecklistQueryKey();
  const queryClient = useQueryClient();
  const graphqlClient = useGraphqlClient();
  const checklistAPI = createChecklistAPI(graphqlClient);
  const checklistCache = createChecklistCache(queryKey, queryClient);
  const { i18n } = useLingui();

  return useMutation({
    mutationFn: async (input: CreateChecklistInput) => {
      const response = await checklistAPI.create(input);
      return response;
    },
    onMutate: (input: CreateChecklistInput) => {
      const newChecklist = { ...input, createdAt: '', updatedAt: '' };
      const previousData = checklistCache.add(newChecklist);
      return previousData;
    },
    onError: (error, input) => {
      console.error('Error creating Checklist: ', error, input);
      snackbarStore.set.create(
        'error',
        i18n.t({
          id: 'checklist.errors.create',
          message: 'Error creating Checklist. Please try again later!'
        })
      );
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey });
      queryClient.invalidateQueries({ queryKey: getQueryKey });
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
        const result = await checklistAPI.get(date);
        return (result as Checklist) || null;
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
  const queryKey = useListAllChecklistsQueryKey();
  const queryClient = useQueryClient();
  const graphqlClient = useGraphqlClient();
  const checklistAPI = createChecklistAPI(graphqlClient);
  const checklistCache = createChecklistCache(queryKey, queryClient);
  const { i18n } = useLingui();

  return useMutation({
    mutationFn: async (input: Checklist) => {
      const response = await checklistAPI.update(input);
      return response;
    },
    onMutate: (input: Checklist) => {
      const previousData = checklistCache.update(input);
      return previousData;
    },
    onError: (error, input) => {
      console.error('Error updating Checklist: ', error, input);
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
  const queryKey = useListAllChecklistsQueryKey();
  const queryClient = useQueryClient();
  const graphqlClient = useGraphqlClient();
  const checklistAPI = createChecklistAPI(graphqlClient);
  const checklistCache = createChecklistCache(queryKey, queryClient);
  const { i18n } = useLingui();

  return useMutation({
    mutationFn: async (date: string) => {
      const response = await checklistAPI.delete(date);
      return response;
    },
    onMutate: (date: string) => {
      const previousData = checklistCache.remove(date);
      return previousData;
    },
    onError: (error, input) => {
      console.error('Error deleting Checklist: ', error, input);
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
  date: string = calendarStore.get.selectedDate().format('YYYY-MM-DD')
) {
  const queryKey = ['GetChecklist', { date }];
  return queryKey;
}
