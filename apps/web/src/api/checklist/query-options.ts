import { QueryKey } from '@tanstack/react-query';
import { ListChecklistItemsQueryVariables } from '@/__generated__/API';

/**
 * Generates a query key for listing todos.
 *
 * @param {ListChecklistItemsQueryVariables} variables - The variables for the todo query.
 * @returns {QueryKey} The query key for the todo list.
 */
export function listChecklistItemsQueryKey(
  variables: ListChecklistItemsQueryVariables
): QueryKey {
  // Return a query key array that includes the query name and variables
  return ['ListChecklistItems', variables] as QueryKey;
}
