import { useMutation, QueryKey, useQueryClient } from '@tanstack/react-query';
import { v4 } from 'uuid';
import { produce } from 'immer';
import { useLingui } from '@lingui/react';
import { snackbarStore } from '@/stores/snackbar-store';
import { CreateChecklistItemInput } from '@/__generated__/API';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { ChecklistItem } from './types';

/**
 * Custom hook to create a new todo using a GraphQL mutation.
 *
 * @param {QueryKey} queryKey - The key for the query to update the cache.
 * @returns {MutationResult} The mutation result including methods and state.
 */
export function useCreateChecklistItem(queryKey: QueryKey) {
  // Initialize the query client for cache management
  const queryClient = useQueryClient();

  // Initialize the GraphQL client for making API calls
  const graphqlClient = useGraphqlClient();

  // Get the internationalization (i18n) object for localized messages
  const { i18n } = useLingui();

  // Return the mutation hook with the specified configuration
  return useMutation({
    // Define the mutation function to create a new todo
    mutationFn: async (variables: CreateChecklistItemInput) => {
      const response = await graphqlClient.models.ChecklistItem.create({
        ...variables,
        // Redefine the ID and owner fields to avoid type issues
        id: variables.id as string,
        owner: variables.owner as string,
      });

      // Throw an error if there are any in the response
      if (response.errors) {
        throw response.errors;
      }

      // Return the data from the response
      return response.data;
    },
    // Optimistically update the cache before the mutation is performed
    onMutate: (input) => {
      // Get the previous list of todos from the cache
      const previousTodos = queryClient.getQueriesData<ChecklistItem[]>({
        queryKey,
      });

      // Create a new todo with a unique ID
      const newTodo = {
        ...input,
        id: v4(),
      } as ChecklistItem;

      // Update the cache with the new todo
      previousTodos.forEach(([queryKey, previousTodoData]) => {
        if (previousTodoData) {
          queryClient.setQueryData(queryKey, () => {
            return produce(previousTodoData ?? {}, (draft) => {
              draft.push(newTodo);
            });
          });
        }
      });

      // Return the previous todos to be used in case of an error
      return { previousTodos };
    },
    // Handle any errors that occur during the mutation
    onError: (error, newTodo, context) => {
      // Log the error and the new todo to the console
      console.error('Error creating todo: ', error, newTodo);

      // Display an error message to the user
      snackbarStore.set.create(
        'error',
        i18n.t({
          id: 'todo.errors.create',
          message: 'Error creating todo. Please try again later!',
        })
      );

      // Revert the cache to the previous state if an error occurred
      context?.previousTodos.forEach(([queryKey, todoData]) => {
        if (todoData) {
          queryClient.setQueryData(queryKey, todoData);
        }
      });
    },
  });
}
