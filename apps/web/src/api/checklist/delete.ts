import { useMutation, QueryKey, useQueryClient } from '@tanstack/react-query';
import { produce } from 'immer';
import { useLingui } from '@lingui/react';
import { snackbarStore } from '@/stores/snackbar-store';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { ChecklistItem } from './types';
import { useCalendarStore } from '@/stores/calendar-store';
import { listChecklistItemsQueryKey } from './query-options';
import { authStore } from '@/stores/auth-store';

/**
 * Custom hook to delete a ChecklistItem using a GraphQL mutation.
 *
 * @param {QueryKey} queryKey - The key for the query to update the cache.
 * @returns {MutationResult} The mutation result including methods and state.
 */
export function useDeleteChecklistItem(queryKey: QueryKey) {
  // Initialize the query client for cache management
  const queryClient = useQueryClient();

  // Initialize the GraphQL client for making API calls
  const graphqlClient = useGraphqlClient();

  // Get the internationalization (i18n) object for localized messages
  const { i18n } = useLingui();

  // Get the calendar store for accessing start date and slots
  const { startDate, slots } = useCalendarStore();

  // Return the mutation hook with the specified configuration
  return useMutation({
    // Define the mutation function to delete a ChecklistItem
    mutationFn: async (
      input: Parameters<typeof graphqlClient.models.ChecklistItem.delete>[0]
    ) => {
      const response = await graphqlClient.models.ChecklistItem.delete(input);

      // Throw an error if there are any in the response
      if (response.errors) {
        throw response.errors;
      }

      // Return the data from the response
      return response.data;
    },
    // Optimistically update the cache before the mutation is performed
    onMutate: (input) => {
      // Get the previous list of ChecklistItems from the cache
      const previousChecklistItems = queryClient.getQueriesData<
        ChecklistItem[]
      >({
        queryKey,
      });

      // Update the cache by removing the deleted ChecklistItem
      previousChecklistItems.forEach(([queryKey, ChecklistItemData]) => {
        if (ChecklistItemData) {
          queryClient.setQueryData<ChecklistItem[]>(queryKey, () =>
            produce(ChecklistItemData, (draft) => {
              draft.filter((ChecklistItem) => ChecklistItem.id !== input.id);
            })
          );
        }
      });

      // Return the previous ChecklistItems to be used in case of an error
      return { previousChecklistItems };
    },
    // Handle any errors that occur during the mutation
    onError: (error, deletedChecklistItem, context) => {
      // Log the error and the deleted ChecklistItem to the console
      console.error(
        'Error deleting ChecklistItem: ',
        error,
        deletedChecklistItem
      );

      // Display an error message to the user
      snackbarStore.set.create(
        'error',
        i18n.t({
          id: 'ChecklistItem.errors.delete',
          message: 'Error deleting ChecklistItem. Please try again later!',
        })
      );

      // Revert the cache to the previous state if an error occurred
      context?.previousChecklistItems.forEach(
        ([queryKey, previousChecklistItems]) => {
          if (previousChecklistItems) {
            queryClient.setQueryData(queryKey, previousChecklistItems);
          }
        }
      );
    },
    // Invalidate the queries to refresh the cache after a successful mutation
    onSuccess: (deletedChecklistItem, _, context) => {
      if (!deletedChecklistItem) return;

      // Invalidate the query to refresh the ChecklistItem list
      queryClient.invalidateQueries({ queryKey });

      // Invalidate the calendar list query to update the presence of ChecklistItems
      const calendarListQueryKey = listChecklistItemsQueryKey({
        limit: 1000,
        filter: {
          and: [
            {
              date: {
                gt: startDate.subtract(1, 'day').endOf('day').toISOString(),
              },
            },
            {
              date: {
                lt: startDate.add(slots + 1, 'day').toISOString(),
              },
            },
            {
              owner: {
                eq: authStore.get.userId(),
              },
            },
          ],
        },
      });
      queryClient.invalidateQueries({ queryKey: calendarListQueryKey });
    },
  });
}
