import { EntityType } from '@/__generated__/API';
import { MediaLayout } from '@/app/[lang]/(shell)/learn/components/media-layout';
// import {
//   ListEntities,
//   ListEntitiesQueryVariables,
// } from '../learn/graphql/queries/list-entities.generated';
import {
  getServerQueryClient,
  prefetchGraphqlInfiniteQuery,
} from '@/utils/react-query-server';
import { Trans } from '@lingui/macro';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { PageProps } from '@/types';

export default async function SearchPage(
  props: PageProps & { searchParams?: { query?: string } }
) {
  const searchTerm = props.searchParams?.query ?? '';

  const variables: any /* ListEntitiesQueryVariables */ = {
    filter: {
      and: [
        {
          or: [
            {
              entityType: { eq: EntityType.COURSE },
            },
            {
              entityType: { eq: EntityType.REPLAY },
            },
          ],
        },
        {
          or: [
            {
              title: { matchPhrase: searchTerm },
            },
            {
              description: { matchPhrase: searchTerm },
            },
          ],
        },
      ],
    },
  };

  // if (searchTerm) {
  //   await prefetchGraphqlInfiniteQuery('entities', ListEntities, variables);
  // }

  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <MediaLayout
        title={<Trans id="search.title">Search Results</Trans>}
        variables={variables}
        defaultView="list"
        emptyState={
          searchTerm
            ? {
                title: (
                  <Trans id="search.notResultsTitle">
                    We couldn&apos;t find results for &quot;{searchTerm}&quot;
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
