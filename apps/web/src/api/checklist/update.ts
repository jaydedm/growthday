import {
  useMutation,
  QueryKey,
  useQueryClient,
  QueryClient,
} from '@tanstack/react-query';
import { produce } from 'immer';
import { useLingui } from '@lingui/react';
import assign from 'lodash-es/assign';
import { snackbarStore } from '@/stores/snackbar-store';
import { UpdateChecklistItemInput } from '@/__generated__/API';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { ChecklistItem, RemoveNull } from './types';

/**
 * Helper function to update a ChecklistItem in the query data.
 *
 * @param {QueryClient} queryClient - The query client to update the cache.
 * @param {[QueryKey, ChecklistItem[]][]} previousChecklistItems - The previous ChecklistItem data from the cache.
 * @param {ChecklistItem} updatedChecklistItem - The updated ChecklistItem item.
 */
const updateChecklistItemInQueryData = (
  queryClient: QueryClient,
  previousChecklistItems: [QueryKey, ChecklistItem[]][],
  updatedChecklistItem: ChecklistItem
) => {
  previousChecklistItems.forEach(([queryKey, previousChecklistItemData]) => {
    if (previousChecklistItemData) {
      queryClient.setQueryData<ChecklistItem[]>(queryKey, () => {
        return produce(
          (previousChecklistItemData ?? {}) as ChecklistItem[],
          (draft) => {
            draft.forEach((ChecklistItem) => {
              if (
                ChecklistItem &&
                updatedChecklistItem &&
                ChecklistItem.id === updatedChecklistItem.id
              ) {
                assign(ChecklistItem, updatedChecklistItem);
              }
            });
          }
        );
      });
    }
  });
};

/**
 * Custom hook to update a ChecklistItem using a GraphQL mutation.
 *
 * @param {QueryKey} queryKey - The key for the query to update the cache.
 * @returns {MutationResult} The mutation result including methods and state.
 */
export function useUpdateChecklistItem(queryKey: QueryKey) {
  // Initialize the query client for cache management
  const queryClient = useQueryClient();

  // Initialize the GraphQL client for making API calls
  const graphqlClient = useGraphqlClient();

  // Get the internationalization (i18n) object for localized messages
  const { i18n } = useLingui();

  // Return the mutation hook with the specified configuration
  return useMutation({
    // Define the mutation function to update a ChecklistItem
    mutationFn: async (variables: RemoveNull<UpdateChecklistItemInput>) => {
      const response =
        await graphqlClient.models.ChecklistItem.update(variables);

      // Throw an error if there are any in the response
      if (response.errors) {
        throw response.errors;
      }

      // Return the data from the response as an array of ChecklistItems
      return response.data as unknown as ChecklistItem[];
    },
    // Optimistically update the cache before the mutation is performed
    onMutate: (input) => {
      // Get the previous list of ChecklistItems from the cache
      const previousChecklistItems = queryClient.getQueriesData({ queryKey });

      // Update the cache with the updated ChecklistItem
      updateChecklistItemInQueryData(
        queryClient,
        previousChecklistItems as any,
        input as ChecklistItem
      );

      // Return the previous ChecklistItems to be used in case of an error
      return { previousChecklistItems };
    },
    // Handle any errors that occur during the mutation
    onError: (error, updatedChecklistItem, context) => {
      // Log the error and the updated ChecklistItem to the console
      console.error(
        'Error updating ChecklistItem: ',
        error,
        updatedChecklistItem
      );

      // Display an error message to the user
      snackbarStore.set.create(
        'error',
        i18n.t({
          id: 'ChecklistItem.errors.update',
          message: 'Error updating ChecklistItem. Please try again later!',
        })
      );

      // Revert the cache to the previous state if an error occurred
      context?.previousChecklistItems.forEach(
        ([queryKey, ChecklistItemData]) => {
          if (ChecklistItemData) {
            queryClient.setQueryData(queryKey, ChecklistItemData);
          }
        }
      );
    },
    // Handle successful mutation
    onSuccess: (updatedChecklistItem, _, context) => {
      if (!updatedChecklistItem) return;

      // Update the cache with the new ChecklistItem data
      updateChecklistItemInQueryData(
        queryClient,
        context.previousChecklistItems as any,
        updatedChecklistItem as unknown as RemoveNull<ChecklistItem>
      );
    },
  });
}
