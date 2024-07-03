import { QueryKey } from '@tanstack/react-query';
import { ListTodosQueryVariables } from '@/__generated__/API';

/**
 * Generates a query key for listing todos.
 * 
 * @param {ListTodosQueryVariables} variables - The variables for the todo query.
 * @returns {QueryKey} The query key for the todo list.
 */
export function listTodosQueryKey(variables: ListTodosQueryVariables): QueryKey {
  // Return a query key array that includes the query name and variables
  return ['ListTodos', variables] as QueryKey;
}
