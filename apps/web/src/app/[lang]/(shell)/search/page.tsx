import { MediaLayout } from '@/app/[lang]/(shell)/learn/components/media-layout';
import { ListMediaData } from '@/app/[lang]/(shell)/learn/types';
import { Trans } from '@lingui/macro';
import {
  SearchQuery,
  SearchQueryQuery,
  SearchQueryQueryVariables,
} from './graphql/search-query.generated';
import { graphqlServerClient } from '@/utils/amplify-utils-server';
import { PageProps } from '@/types';
import type {
  GeneratedQuery,
  GraphQLOptionsV6,
} from '@aws-amplify/api-graphql';

const graphqlOptions: GraphQLOptionsV6<
  unknown,
  GeneratedQuery<SearchQueryQueryVariables, SearchQueryQuery>
> = {
  query: SearchQuery,
  variables: {
    query: '',
  },
};

export default async function SearchPage(
  props: PageProps & { searchParams?: { query?: string } }
) {
  graphqlOptions.variables!.query = props.searchParams?.query ?? '';
  let searchMedia: ListMediaData = null;
  if (graphqlOptions.variables!.query) {
    const { data } = await graphqlServerClient().graphql(graphqlOptions);
    searchMedia = data.searchMedia;
  }
  return (
    <MediaLayout
      title={<Trans id="search.title">Search Results</Trans>}
      infiniteScrollOptions={{ ...graphqlOptions, dataKey: 'searchMedia' }}
      emptyState={
        graphqlOptions.variables!.query
          ? {
              title: (
                <Trans id="search.notResultsTitle">
                  We couldn&apos;t find results for{' '}
                  {graphqlOptions.variables!.query}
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
      defaultView="list"
      initialData={searchMedia}
    />
  );
}
