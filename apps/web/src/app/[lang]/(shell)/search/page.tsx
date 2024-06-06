import { SearchEntitiesFilterInput } from '@/api/entities/query-options';
import { searchEntities } from '@/api/entities/search-server';
import { getServerQueryClient } from '@/utils/react-query-server';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { PageProps } from '@/types';
import { SearchListLayout } from './components/search-list-layout';

export default async function SearchPage(
  props: PageProps & { searchParams?: { query?: string } }
) {
  const searchTerm = props.searchParams?.query ?? '';
  const variables: SearchEntitiesFilterInput = {
    query: searchTerm,
  };

  if (searchTerm) {
    await searchEntities(variables);
  }

  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <SearchListLayout variables={variables} />
    </HydrationBoundary>
  );
}
