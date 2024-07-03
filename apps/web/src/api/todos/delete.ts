import { useMutation, QueryKey, useQueryClient } from '@tanstack/react-query';
import { produce } from 'immer';
import { useLingui } from '@lingui/react';
import { snackbarStore } from '@/stores/snackbar-store';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { TodoItem } from './types';
import { useCalendarStore } from '@/stores/calendar-store';
import { listTodosQueryKey } from './query-options';
import { authStore } from '@/stores/auth-store';

/**
 * Custom hook to delete a todo using a GraphQL mutation.
 * 
 * @param {QueryKey} queryKey - The key for the query to update the cache.
 * @returns {MutationResult} The mutation result including methods and state.
 */
export function useDeleteTodo(queryKey: QueryKey) {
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
    // Define the mutation function to delete a todo
    mutationFn: async (
      input: Parameters<typeof graphqlClient.models.Todo.delete>[0]
    ) => {
      const response = await graphqlClient.models.Todo.delete(input);
      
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
      const previousTodos = queryClient.getQueriesData<TodoItem[]>({ queryKey });
      
      // Update the cache by removing the deleted todo
      previousTodos.forEach(([queryKey, todoData]) => {
        if (todoData) {
          queryClient.setQueryData<TodoItem[]>(queryKey, () =>
            produce(todoData, (draft) => {
              draft.filter(todo => todo.id !== input.id);
            })
          );
        }
      });
      
      // Return the previous todos to be used in case of an error
      return { previousTodos };
    },
    // Handle any errors that occur during the mutation
    onError: (error, deletedTodo, context) => {
      // Log the error and the deleted todo to the console
      console.error('Error deleting todo: ', error, deletedTodo);
      
      // Display an error message to the user
      snackbarStore.set.create(
        'error',
        i18n.t({
          id: 'todo.errors.delete',
          message: 'Error deleting todo. Please try again later!',
        })
      );
      
      // Revert the cache to the previous state if an error occurred
      context?.previousTodos.forEach(([queryKey, previousTodos]) => {
        if (previousTodos) {
          queryClient.setQueryData(queryKey, previousTodos);
        }
      });
    },
    // Invalidate the queries to refresh the cache after a successful mutation
    onSuccess: (deletedTodo, _, context) => {
      if (!deletedTodo) return;
      
      // Invalidate the query to refresh the todo list
      queryClient.invalidateQueries({ queryKey });
      
      // Invalidate the calendar list query to update the presence of todos
      const calendarListQueryKey = listTodosQueryKey({
        limit: 1000,
        filter: {
          and: [
            {
              date: {
                gt: startDate.subtract(1, 'day').endOf('day').toISOString()
              }
            },
            {
              date: {
                lt: startDate.add(slots + 1, 'day').toISOString()
              }
            },
            {
              owner: {
                eq: authStore.get.userId(),
              }
            }
          ]
        }
      });
      queryClient.invalidateQueries({ queryKey: calendarListQueryKey });
    },
  });
}
