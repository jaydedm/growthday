import { EntityType } from '@/__generated__/API';
import {
  SearchEntitiesFilterInput,
  searchEntitiesQueryKey,
  searchEntitiesVariables,
} from '@/api/entities/query-options';
import { SearchEntitiesQuery } from '@/api/entities/search-query';
import { EntityItem, SearchEntityItem } from '@/api/entities/types';
import { getServerGraphqlClient } from '@/utils/amplify-utils-server';
import { getServerQueryClient } from '@/utils/react-query-server';
import { GraphQLResult } from '@aws-amplify/api';
import { Trans } from '@lingui/macro';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import compact from 'lodash-es/compact';
import { MediaLayout } from '../components/media-layout';

const variables: SearchEntitiesFilterInput = { type: [EntityType.REPLAY] };

export default async function ReplaysPage() {
  const queryClient = getServerQueryClient();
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

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <MediaLayout
        title={<Trans id="learn.classesTitle">Latest Classes</Trans>}
        variables={variables}
        emptyState={{
          title: <Trans id="replays.emptyStateTitle">No classes found</Trans>,
          subtitle: (
            <Trans id="replays.emptyStateSubtitle">
              Browse from our popular topics and courses below
            </Trans>
          ),
        }}
      />
    </HydrationBoundary>
  );
}
