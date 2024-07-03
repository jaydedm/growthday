import { useQuery } from '@tanstack/react-query';
import { ListTodosQueryVariables } from '@/__generated__/API';
import { listTodosQueryKey } from './query-options';
import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { TodoItem, RemoveNull } from './types';

/**
 * Fetches all todos using pagination.
 * 
 * @param {ListTodosQueryVariables} variables - The variables for the todo query.
 * @param {ReturnType<typeof useGraphqlClient>} graphqlClient - The GraphQL client to perform the query.
 * @returns {Promise<TodoItem[]>} A promise that resolves to an array of TodoItems.
 * @throws Will throw an error if the query encounters any issues.
 */
export async function fetchAllTodos(
  variables: ListTodosQueryVariables,
  graphqlClient: ReturnType<typeof useGraphqlClient>
): Promise<TodoItem[]> {
  // Perform the initial query to fetch tasks
  const { data: firstResponse, errors, nextToken: firstNextToken } = await graphqlClient.models.Todo.list({
    ...variables,
    // Redefine the limit and filter to avoid type issues
    limit: variables.limit as number | undefined,
    filter: variables.filter as any
  });

  // Throw an error if there are any in the response
  if (errors?.length) throw errors;
  
  // Return the response if there's no next token or if no todos were found
  if (!firstNextToken || !firstResponse.length) return firstResponse;

  // Initialize results with the first response and set the next token
  let results: TodoItem[] = firstResponse as RemoveNull<TodoItem>[];
  let nextToken: string | null = firstNextToken;

  // Fetch subsequent pages of todos using the next token
  while (nextToken) {
    const { data, errors, nextToken: token }: any = await graphqlClient.models.Todo.list({
      ...variables,
      limit: variables.limit as number | undefined,
      filter: variables.filter as any,
      nextToken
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
 * Custom hook to list todos using a GraphQL query.
 * 
 * @param {ListTodosQueryVariables} variables - The variables for the todo query.
 * @returns {QueryResult} The query result including data, error, and status.
 */
export function useListTodos(variables: ListTodosQueryVariables) {
  // Generate the query key using the provided variables
  const queryKey = listTodosQueryKey(variables);
  
  // Initialize the GraphQL client for making API calls
  const graphqlClient = useGraphqlClient();

  // Return the query hook with the specified configuration
  return useQuery({
    queryKey,
    queryFn: async () => {
      // Fetch all todos using the helper function
      const results = await fetchAllTodos(variables, graphqlClient);
      
      // Return the fetched todos as an array of TodoItem objects
      return results as TodoItem[];
    }
  });
}
