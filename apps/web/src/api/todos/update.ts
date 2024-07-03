import { useMutation, QueryKey, useQueryClient, QueryClient } from '@tanstack/react-query';
import { produce } from 'immer';
import { useLingui } from '@lingui/react';
import assign from 'lodash-es/assign';
import { snackbarStore } from '@/stores/snackbar-store';
import { UpdateTodoInput } from '@/__generated__/API';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { TodoItem, RemoveNull } from './types';

/**
 * Helper function to update a todo in the query data.
 * 
 * @param {QueryClient} queryClient - The query client to update the cache.
 * @param {[QueryKey, TodoItem[]][]} previousTodos - The previous todo data from the cache.
 * @param {TodoItem} updatedTodo - The updated todo item.
 */
const updateTodoInQueryData = (
  queryClient: QueryClient,
  previousTodos: [QueryKey, TodoItem[]][],
  updatedTodo: TodoItem
) => {
  previousTodos.forEach(([queryKey, previousTodoData]) => {
    if (previousTodoData) {
      queryClient.setQueryData<TodoItem[]>(queryKey, () => {
        return produce(
          (previousTodoData ?? {}) as TodoItem[],
          (draft) => {
            draft.forEach((todo) => {
              if (
                todo &&
                updatedTodo &&
                todo.id === updatedTodo.id
              ) {
                assign(todo, updatedTodo);
              }
            });
          }
        );
      });
    }
  });
};

/**
 * Custom hook to update a todo using a GraphQL mutation.
 * 
 * @param {QueryKey} queryKey - The key for the query to update the cache.
 * @returns {MutationResult} The mutation result including methods and state.
 */
export function useUpdateTodo(queryKey: QueryKey) {
  // Initialize the query client for cache management
  const queryClient = useQueryClient();
  
  // Initialize the GraphQL client for making API calls
  const graphqlClient = useGraphqlClient();
  
  // Get the internationalization (i18n) object for localized messages
  const { i18n } = useLingui();
  
  // Return the mutation hook with the specified configuration
  return useMutation({
    // Define the mutation function to update a todo
    mutationFn: async (variables: RemoveNull<UpdateTodoInput>) => {
      const response = await graphqlClient.models.Todo.update(variables);
      
      // Throw an error if there are any in the response
      if (response.errors) {
        throw response.errors;
      }
      
      // Return the data from the response as an array of TodoItems
      return response.data as unknown as TodoItem[];
    },
    // Optimistically update the cache before the mutation is performed
    onMutate: (input) => {
      // Get the previous list of todos from the cache
      const previousTodos = queryClient.getQueriesData({ queryKey });
      
      // Update the cache with the updated todo
      updateTodoInQueryData(
        queryClient,
        previousTodos as any,
        input as TodoItem
      );
      
      // Return the previous todos to be used in case of an error
      return { previousTodos };
    },
    // Handle any errors that occur during the mutation
    onError: (error, updatedTodo, context) => {
      // Log the error and the updated todo to the console
      console.error('Error updating todo: ', error, updatedTodo);
      
      // Display an error message to the user
      snackbarStore.set.create(
        'error',
        i18n.t({
          id: 'todo.errors.update',
          message: 'Error updating todo. Please try again later!',
        })
      );
      
      // Revert the cache to the previous state if an error occurred
      context?.previousTodos.forEach(([queryKey, todoData]) => {
        if (todoData) {
          queryClient.setQueryData(queryKey, todoData);
        }
      });
    },
    // Handle successful mutation
    onSuccess: (updatedTodo, _, context) => {
      if (!updatedTodo) return;
      
      // Update the cache with the new todo data
      updateTodoInQueryData(
        queryClient,
        context.previousTodos as any,
        updatedTodo as unknown as RemoveNull<TodoItem>
      );
    },
  });
}
