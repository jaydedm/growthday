import { EntityType } from '@/__generated__/API';
import {
  SearchEntitiesFilterInput,
  searchEntitiesQueryKey,
  searchEntitiesVariables,
} from '@/api/entities/query-options';
import { SearchEntitiesQuery } from '@/api/entities/search-query';
import { EntityItem, SearchEntityItem } from '@/api/entities/types';
import { MediaLayout } from '@/app/[lang]/(shell)/learn/components/media-layout';
import { getServerGraphqlClient } from '@/utils/amplify-utils-server';
import { getServerQueryClient } from '@/utils/react-query-server';
import { GraphQLResult } from '@aws-amplify/api';
import { Trans } from '@lingui/macro';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { PageProps } from '@/types';
import compact from 'lodash-es/compact';

export default async function SearchPage(
  props: PageProps & { searchParams?: { query?: string } }
) {
  const variables: SearchEntitiesFilterInput = {
    query: props.searchParams?.query ?? '',
    type: [EntityType.COURSE, EntityType.REPLAY],
  };
  const queryClient = getServerQueryClient();

  if (variables.query) {
    const graphqlClient = getServerGraphqlClient();
    const listOptions = searchEntitiesVariables(variables);

    await queryClient.prefetchInfiniteQuery({
      initialPageParam: 0,
      queryKey: searchEntitiesQueryKey(variables),
      async queryFn({ pageParam }) {
        // const { data: entities, errors } =
        //   await graphqlClient.queries.searchEntities(
        //     searchEntitiesVariables(courseVariables)
        //   );

        // TODO: Switch back to searchEntities query when selectionSet with custom queries is available in aws sdk
        const { data, errors } = (await graphqlClient.graphql({
          query: SearchEntitiesQuery,
          variables: searchEntitiesVariables(variables),
        })) as GraphQLResult<{ searchEntities: SearchEntityItem[] }>;

        if (errors?.length) {
          throw errors;
        }
        return {
          entities: compact(data.searchEntities) as EntityItem[],
          pageParam: pageParam + listOptions.size,
        };
      },
    });
  }

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <MediaLayout
        title={<Trans id="search.title">Search Results</Trans>}
        variables={variables}
        defaultView="list"
        emptyState={
          variables.query
            ? {
                title: (
                  <Trans id="search.notResultsTitle">
                    We couldn&apos;t find results for &quot;{variables.query}
                    &quot;
                  </Trans>
                ),
                subtitle: (
                  <Trans id="search.notResultsSubtitle">
                    Search again or browse from our popular topics and courses
                    below
                  </Trans>
                ),
              }
            : {
                title: (
                  <Trans id="search.noQueryTitle">
                    You have to type a search term
                  </Trans>
                ),
                subtitle: (
                  <Trans id="search.noQuerySubtitle">
                    Search again or browse from our popular topics and courses
                    below
                  </Trans>
                ),
              }
        }
      />
    </HydrationBoundary>
  );
}
