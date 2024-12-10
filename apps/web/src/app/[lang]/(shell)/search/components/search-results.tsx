'use client';

import { useSearchEntities } from '@/api/entities/search';
import { useGetEntitlements } from '@/entitlements/api/get';
import { Paper, Stack } from '@mui/material';
import { useEffect } from 'react';
import { useIntersectionObserver } from 'usehooks-ts';
import { RESULTS_PER_PAGE } from '../constants';
import { DidYouMean } from './did-you-mean';
import { NoResultsCard } from './no-results-card';
import { SearchCard } from './search-card';
import { SkeletonCard } from './skeleton-card';

interface SearchResultsProps {
  searchTerm: string;
  suggest: boolean;
}

const SearchResults = ({ searchTerm, suggest }: SearchResultsProps) => {
  const userEntitlements = useGetEntitlements().data;
  const variables = {
    query: searchTerm,
    pageSize: RESULTS_PER_PAGE,
    enableSuggestions: suggest,
    userEntitlements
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
    <Stack direction={'column'}>
      <DidYouMean
        query={searchTerm}
        suggest={data?.suggest}
        isLoading={isLoading}
      />

      <Paper sx={{ p: 3 }}>
        {noResults ? (
          <NoResultsCard searchTerm={searchTerm} />
        ) : (
          <Stack py={1} spacing={3} direction="column">
            {isLoading
              ? Array.from({ length: RESULTS_PER_PAGE }).map((_, index) => (
                  <SkeletonCard key={index} />
                ))
              : data?.entities?.map((entity) => (
                  <SearchCard key={entity.id} entity={entity} />
                ))}
            <div ref={ref} />
          </Stack>
        )}
      </Paper>
    </Stack>
  );
};

export default SearchResults;
