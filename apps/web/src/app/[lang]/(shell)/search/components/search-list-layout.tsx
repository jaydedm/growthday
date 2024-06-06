'use client';

import { useSearchEntities } from '@/api/entities/search';
import { SearchEntitiesFilterInput } from '@/api/entities/query-options';
import { Trans } from '@lingui/macro';
import Link from '@mui/material/Link';
import { SearchCard } from './search-card';
import { BackLink } from '@/components/back-link';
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

  const suggestion = data?.suggest;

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
              {suggestion && (
                <Typography fontStyle="italic" variant="body2">
                  <Trans id="search.sugestion">
                    Did you mean{' '}
                    <Link href={`/search?query=${suggestion}`}>
                      {suggestion}
                    </Link>
                    ?
                  </Trans>
                </Typography>
              )}
            </CardContent>
          </Card>
        </Stack>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <Paper sx={{ p: 3 }}>
        <Stack spacing={2} direction="column">
          <BackLink href="/learn" />
          <Typography gutterBottom fontWeight={500} variant="h5" component="h1">
            <Trans id="search.title">Search Results</Trans>
          </Typography>
          <Stack py={1} spacing={3} direction="column">
            {data?.entities?.map((entity: SearchEntityItem) => (
              <SearchCard entity={entity} key={entity.slugId} />
            ))}
          </Stack>
          <InfiniteLoader
            py={8}
            hasMore={hasNextPage}
            loadMore={fetchNextPage}
            isLoading={isLoading || isFetchingNextPage}
          >
            <Loading />
          </InfiniteLoader>
        </Stack>
      </Paper>
    </PageLayout>
  );
}
