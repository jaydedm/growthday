import { PageProps } from '@/types';
import SearchResults from './components/search-results';

export default function SearchPage(
  props: PageProps & { searchParams?: { query?: string } }
) {
  const searchTerm = props.searchParams?.query ?? '';

  return <SearchResults searchTerm={searchTerm} />;
}
