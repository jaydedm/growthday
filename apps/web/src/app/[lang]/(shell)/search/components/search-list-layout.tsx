'use client';

import { useSearchEntities } from '@/api/entities/search';
import { SearchEntitiesFilterInput } from '@/api/entities/query-options';
import { Trans } from '@lingui/macro';
import Link from '@mui/material/Link';
import { SearchCard } from './search-card';
import { Loading } from '@/components/loading';
import { InfiniteLoader } from '@/components/infinite-loader';
import { PageLayout } from '@/components/layouts/page-layout';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { SearchEntityItem } from '@/api/entities/types';

export type SearchListLayoutProps = {
  variables: SearchEntitiesFilterInput;
};

export function SearchListLayout({ variables }: SearchListLayoutProps) {
  const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } =
    useSearchEntities(variables);

  if (!isLoading && !data?.total) {
    const searchTerm = variables.query;
    return (
      <PageLayout>
        <Stack spacing={2} direction="column">
          <Typography gutterBottom fontWeight={500} variant="h5" component="h1">
            <Trans id="search.title">Search Results</Trans>
          </Typography>
          <Card>
            <CardContent>
              <Typography gutterBottom variant="h5" fontWeight={600}>
                {searchTerm ? (
                  <Trans id="search.notResultsTitle">
                    We couldn&apos;t find results for &quot;{searchTerm}
                    &quot;
                  </Trans>
                ) : (
                  <Trans id="search.noQueryTitle">
                    You have to type a search term
                  </Trans>
                )}
              </Typography>
              <Typography>
                <Trans id="search.notResultsSubtitle">
                  Search again or browse from our popular topics and courses
                </Trans>
              </Typography>
            </CardContent>
          </Card>
        </Stack>
      </PageLayout>
    );
  }

  const query = data?.suggest || variables.query;
  const actualQuery = variables.query;

  return (
    <PageLayout>
      <Stack spacing={2} direction="column">
        <Typography fontWeight={500} variant="h5" component="h1">
          <Trans id="search.title">Search Results</Trans>
        </Typography>
        {actualQuery && actualQuery !== query && (
          <Stack spacing={0} direction="column">
            <Typography>
              <Trans id="search.showingResults">
                You&apos;re seeing results for{' '}
                <Link
                  href={`/search?query=${query}`}
                  variant="inherit"
                  color="primary"
                  fontStyle="italic"
                  fontWeight="bold"
                >
                  {query}
                </Link>
              </Trans>
            </Typography>
            <Typography variant="body2">
              <Trans id="search.originalResult">
                You originally searched{' '}
                <Typography
                  variant="inherit"
                  component="span"
                  color="primary"
                  fontWeight="medium"
                >
                  {actualQuery}
                </Typography>
              </Trans>
            </Typography>
          </Stack>
        )}
        <Paper sx={{ p: 3 }}>
          <Stack py={1} spacing={3} direction="column">
            {data?.entities?.map((entity: SearchEntityItem) => (
              <SearchCard entity={entity} key={entity.slugId} />
            ))}
          </Stack>
          {isLoading && <Loading />}
        </Paper>
        <InfiniteLoader
          py={8}
          hasMore={hasNextPage}
          loadMore={fetchNextPage}
          isLoading={isLoading || isFetchingNextPage}
        >
          <Loading />
        </InfiniteLoader>
      </Stack>
    </PageLayout>
  );
}
