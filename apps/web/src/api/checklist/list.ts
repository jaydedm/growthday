import { useQuery } from '@tanstack/react-query';
import { ListChecklistItemsQueryVariables } from '@/__generated__/API';
import { listChecklistItemsQueryKey } from './query-options';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { ChecklistItem, RemoveNull } from './types';

/**
 * Fetches all ChecklistItems using pagination.
 *
 * @param {ListChecklistItemsQueryVariables} variables - The variables for the ChecklistItem query.
 * @param {ReturnType<typeof useGraphqlClient>} graphqlClient - The GraphQL client to perform the query.
 * @returns {Promise<ChecklistItem[]>} A promise that resolves to an array of ChecklistItems.
 * @throws Will throw an error if the query encounters any issues.
 */
export async function fetchAllChecklistItems(
  variables: ListChecklistItemsQueryVariables,
  graphqlClient: ReturnType<typeof useGraphqlClient>
): Promise<ChecklistItem[]> {
  // Perform the initial query to fetch tasks
  const {
    data: firstResponse,
    errors,
    nextToken: firstNextToken,
  } = await graphqlClient.models.ChecklistItem.list({
    ...variables,
    // Redefine the limit and filter to avoid type issues
    limit: variables.limit as number | undefined,
    filter: variables.filter as any,
  });

  // Throw an error if there are any in the response
  if (errors?.length) throw errors;

  // Return the response if there's no next token or if no ChecklistItems were found
  if (!firstNextToken || !firstResponse.length) return firstResponse;

  // Initialize results with the first response and set the next token
  let results: ChecklistItem[] = firstResponse as RemoveNull<ChecklistItem>[];
  let nextToken: string | null = firstNextToken;

  // Fetch subsequent pages of ChecklistItems using the next token
  while (nextToken) {
    const {
      data,
      errors,
      nextToken: token,
    }: any = await graphqlClient.models.ChecklistItem.list({
      ...variables,
      limit: variables.limit as number | undefined,
      filter: variables.filter as any,
      nextToken,
    });

    // Throw an error if there are any in the response
    if (errors?.length) throw errors;

    // Add the fetched data to results
    if (data) results.push(data as any);

    // Update the next token for the next iteration
    nextToken = token || null;
  }

  // Return the aggregated results
  return results;
}

/**
 * Custom hook to list ChecklistItems using a GraphQL query.
 *
 * @param {ListChecklistItemsQueryVariables} variables - The variables for the ChecklistItem query.
 * @returns {QueryResult} The query result including data, error, and status.
 */
export function useListChecklistItems(
  variables: ListChecklistItemsQueryVariables
) {
  // Generate the query key using the provided variables
  const queryKey = listChecklistItemsQueryKey(variables);

  // Initialize the GraphQL client for making API calls
  const graphqlClient = useGraphqlClient();

  // Return the query hook with the specified configuration
  return useQuery({
    queryKey,
    queryFn: async () => {
      // Fetch all ChecklistItems using the helper function
      const results = await fetchAllChecklistItems(variables, graphqlClient);

      // Return the fetched ChecklistItems as an array of ChecklistItem objects
      return results as ChecklistItem[];
    },
  });
}
