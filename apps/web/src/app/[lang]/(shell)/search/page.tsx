// import { EntityType } from '@/__generated__/API';
// import { SearchEntitiesFilterInput } from '@/api/entities/query-options';
// import { searchEntities } from '@/api/entities/search-server';
// import { MediaGridLayout } from '@/app/[lang]/(shell)/learn/components/media-grid-layout';
// import { Trans } from '@lingui/macro';
import { getServerQueryClient } from '@/utils/react-query-server';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { PageProps } from '@/types';

export default async function SearchPage(
  props: PageProps & { searchParams?: { query?: string } }
) {
  // TODO: fix this with new component and search query
  // const variables: SearchEntitiesFilterInput = {
  //   query: props.searchParams?.query ?? '',
  // };
  // if (variables.query) {
  //   await searchEntities(variables);
  // }

  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      {/*<MediaGridLayout*/}
      {/*  title={<Trans id="search.title">Search Results</Trans>}*/}
      {/*  variables={variables}*/}
      {/*  defaultView="list"*/}
      {/*  emptyState={*/}
      {/*    variables.query*/}
      {/*      ? {*/}
      {/*          title: (*/}
      {/*            <Trans id="search.notResultsTitle">*/}
      {/*              We couldn&apos;t find results for &quot;{variables.query}*/}
      {/*              &quot;*/}
      {/*            </Trans>*/}
      {/*          ),*/}
      {/*          subtitle: (*/}
      {/*            <Trans id="search.notResultsSubtitle">*/}
      {/*              Search again or browse from our popular topics and courses*/}
      {/*              below*/}
      {/*            </Trans>*/}
      {/*          ),*/}
      {/*        }*/}
      {/*      : {*/}
      {/*          title: (*/}
      {/*            <Trans id="search.noQueryTitle">*/}
      {/*              You have to type a search term*/}
      {/*            </Trans>*/}
      {/*          ),*/}
      {/*          subtitle: (*/}
      {/*            <Trans id="search.noQuerySubtitle">*/}
      {/*              Search again or browse from our popular topics and courses*/}
      {/*              below*/}
      {/*            </Trans>*/}
      {/*          ),*/}
      {/*        }*/}
      {/*  }*/}
      {/*/>*/}
    </HydrationBoundary>
  );
}
