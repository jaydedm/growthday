'use client';

import { useSearchEntities } from '@/api/entities/search';
import { PageLayout } from '@/components/layouts/page-layout';
import { Trans } from '@lingui/macro';
import { Paper, Stack } from '@mui/material';
import { useEffect } from 'react';
import { useIntersectionObserver } from 'usehooks-ts';
import { DidYouMean } from './did-you-mean';
import { NoResultsCard } from './no-results-card';
import { SearchCard } from './search-card';
import { SkeletonCard } from './skeleton-card';

interface SearchResultsProps {
  searchTerm: string;
}

const SearchResults = ({ searchTerm }: SearchResultsProps) => {
  const variables = {
    query: searchTerm,
    pageSize: 10,
    enableSuggestions: true
  };
  const { data, fetchNextPage, hasNextPage, isLoading } =
    useSearchEntities(variables);

  const { ref, isIntersecting } = useIntersectionObserver();

  useEffect(() => {
    if (isIntersecting && hasNextPage) {
      fetchNextPage();
    }
  }, [isIntersecting, fetchNextPage, hasNextPage]);
  const noResults = !isLoading && data?.total === 0;

  return (
    <PageLayout
      PageTitleProps={{
        title: <Trans id="search.title">Search Results</Trans>
      }}
    >
      <DidYouMean query={searchTerm} data={data} isLoading={isLoading} />

      <Paper sx={{ p: 3 }}>
        {noResults ? (
          <NoResultsCard searchTerm={searchTerm} />
        ) : (
          <Stack py={1} spacing={3} direction="column">
            {isLoading
              ? Array.from({ length: 10 }).map((_, index) => (
                  <SkeletonCard key={index} />
                ))
              : data?.entities?.map((entity) => (
                  <SearchCard key={entity.slugId} entity={entity} />
                ))}
            <div ref={ref} />
          </Stack>
        )}
      </Paper>
    </PageLayout>
  );
};

export default SearchResults;
