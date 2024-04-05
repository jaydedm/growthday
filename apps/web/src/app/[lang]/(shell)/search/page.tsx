import { MediaGrid } from '@/app/[lang]/(shell)/learn/components/media-grid';
import { PageLayout } from '@/components/layouts/page-layout';
import { Trans } from '@lingui/macro';
import Typography from '@mui/material/Typography';
import { SearchQuery } from './graphql/search-query.generated';
import { graphqlServerClient } from '@/utils/amplify-utils-server';
import { NoSearchQuery } from './components/no-search-query';
import { NoResultsQuery } from './components/no-results-query';
import { PageProps } from '@/types';

export default async function SearchPage(
  props: PageProps & { searchParams?: { query?: string } }
) {
  const query = props.searchParams?.query;
  if (query) {
    const { data } = await graphqlServerClient().graphql({
      query: SearchQuery,
      variables: {
        query,
        limit: 50,
      },
    });
    if (data.searchMedia?.items.length) {
      return (
        <PageLayout>
          <Typography gutterBottom fontWeight={500} variant="h5" component="h1">
            <Trans id="search.title">Search Results</Trans>
          </Typography>
          <MediaGrid
            gridProps={{
              md: 12,
              lg: 12,
              xl: 12,
            }}
            cardDirection="row"
            media={data.searchMedia}
          />
        </PageLayout>
      );
    }
    return (
      <PageLayout>
        <NoResultsQuery query={query} />
      </PageLayout>
    );
  }
  return (
    <PageLayout>
      <NoSearchQuery />
    </PageLayout>
  );
}
