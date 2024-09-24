import { EntityLiveState, EntityType } from '@/__generated__/API';
import { GraphqlClient } from '@/libs/amplify/types';
import type { Schema } from '@/schema';
import {
  DefaultError,
  QueryKey,
  UseSuspenseQueryOptions
} from '@tanstack/react-query';

export type BrowseEntities = Schema['browseEntities']['returnType'];
export type SearchResults = Schema['searchResults']['type'];

/**
 * Constructs the query key used for the `browseEntities` query.
 *
 * @param entityType - The type of entity to browse.
 * @param options - Additional optional parameters for filtering and sorting the query.
 * @returns A query key array.
 */
function browseEntitiesQueryKey(
  entityType: EntityType,
  options: {
    liveState?: EntityLiveState;
    sortField?: string;
    sortDirection?: 'ASC' | 'DESC';
    numResults?: number;
  } = {}
): QueryKey {
  const { liveState, sortField, sortDirection, numResults = 12 } = options;
  return [
    'BrowseEntities',
    entityType,
    liveState,
    sortField,
    sortDirection,
    numResults
  ] as QueryKey;
}

/**
 * Fetches a list of entities using the `browseEntities` GraphQL query.
 *
 * @param graphqlClient - The GraphQL client used to send the query.
 * @param entityType - The type of entity to browse.
 * @param options - An optional object containing query filters and settings.
 * @param options.liveState - The live state of the entities to browse (optional).
 * @param options.sortField - The field to sort the results by (optional).
 * @param options.sortDirection - The direction to sort the results, either 'ASC' or 'DESC' (optional).
 * @param options.numResults - The number of results to retrieve (defaults to 12).
 * @returns A query configuration object for use with `useSuspenseQuery` or `prefetchQuery`.
 */
export function browseEntities(
  graphqlClient: GraphqlClient,
  entityType: EntityType,
  options: {
    liveState?: EntityLiveState;
    sortField?: string;
    sortDirection?: 'ASC' | 'DESC';
    numResults?: number;
  } = {}
): UseSuspenseQueryOptions<
  BrowseEntities | null,
  DefaultError,
  BrowseEntities | null,
  QueryKey
> {
  const { liveState, sortField, sortDirection, numResults = 12 } = options;

  const queryKey = browseEntitiesQueryKey(entityType, {
    liveState,
    sortField,
    sortDirection,
    numResults
  });

  return {
    queryKey,
    queryFn: async () => {
      const { data, errors } = await graphqlClient.queries.browseEntities({
        entityType,
        liveState,
        pageSize: numResults,
        sortField,
        sortDirection
      });

      if (errors && errors.length) {
        const errorMsg = `Error calling browseEntities: ${errors.map((e) => e.message).join(', ')}`;
        console.error(errorMsg);
        throw new Error(errorMsg);
      }

      return data;
    }
  };
}
